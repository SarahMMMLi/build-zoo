#!/usr/bin/env node
'use strict';
// Build Zoo. Node.js 20+. No third-party modules, writes, HTTP calls or publishing.
// Commands given a checkout load that project's JavaScript. Use trusted checkouts only.
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const {execFileSync} = require('node:child_process');
const {createHash} = require('node:crypto');
const sections = ['families','rules','completeness','synthesis','normalForms','openProblems'];
const choices = ['include','support','exclude','hold'];
const nonempty = s => typeof s === 'string' && !!s.trim() &&
  !/^(?:\?+|todo|tbd|missing|placeholder|unknown|n\/a|none|skip|-)$/i.test(s.trim());
const object = x => x && typeof x === 'object' && !Array.isArray(x);
const canon = s => String(s || '').normalize('NFKD').toLowerCase().replace(/[\p{M}]/gu,'').replace(/[^\p{L}\p{N}]+/gu,'');
const read = f => JSON.parse(fs.readFileSync(f === '-' ? 0 : f,'utf8'));
const out = x => console.log(JSON.stringify(x,null,2));
function demand(ok,message){if(!ok) throw Error(message)}
function https(s){
  try{const u=new URL(s);return u.protocol==='https:' && !u.username && !u.password}catch{return false}
}
function idOf(raw){
  if (!nonempty(raw)) return '';
  const text=raw.trim();
  const id=text.replace(/^(?:arxiv:\s*|https?:\/\/(?:www\.|export\.)?arxiv\.org\/(?:abs|pdf|html)\/)/i,'')
    .split(/[?#]/)[0].replace(/\.pdf$/i,'').replace(/v\d+$/i,'').toLowerCase();
  if(/^(?:\d{4}\.\d{4,5}|[a-z-]+(?:\.[a-z]+)?\/\d{7})$/.test(id))return 'arxiv:'+id;
  const doi=text.replace(/^(?:doi:\s*|https?:\/\/(?:dx\.)?doi\.org\/)/i,'').split(/[?#]/)[0].toLowerCase();
  if(/^10\.\d{4,9}\/\S+$/.test(doi))return 'doi:'+doi;
  if(/^https?:\/\/(?:www\.|export\.)?(?:arxiv\.org\/(?:abs|pdf|html)|(?:dx\.)?doi\.org)\//i.test(text))return '';
  return https(text)?'url:'+text.split('#')[0]:'';
}
const idsOf=p=>[...new Set([p.id,p.arxiv,p.doi,p.url,p.pdf].map(idOf).filter(Boolean))];

function inventory(dir){
  demand(dir,'Specify a trusted Zoo checkout.');
  const root=fs.realpathSync(dir);
  const local=file=>require(path.join(root,'scripts',file+'.cjs'));
  const api=local('paper-index'), update=local('update-paper');
  const git=(...args)=>execFileSync('git',['-C',root,...args],{encoding:'utf8'}).trim();
  const prev=process.cwd();
  try{
    process.chdir(root);
    const files=api.readFiles(),ledger=update.getLedger(files);
    demand(api.sectionNames.join()===sections.join(),'The section schema changed. Review the adapter.');
    const refs=files.get('references.js');
    const start=refs.indexOf('const paperAliases='),end=refs.indexOf('function paperTerms(',start);
    demand(start>=0&&end>start,'The edition schema changed. Review the adapter.');
    const extra=vm.runInNewContext(refs.slice(start,end)+';({sourceEditions,paperAliases})',Object.create(null),{timeout:1000});
    const papers=Array.from(api.inspect(files),([key,{paper,sections,topics}])=>{
      const edition=extra.sourceEditions[key]||[],alias=extra.paperAliases[key]||'';
      const ids=[...new Set([...idsOf(paper),idOf(edition[2]),idOf(alias)].filter(Boolean))];
      return {key,title:paper.title,alias,authors:paper.authors,ids,edition,topics,sections,
        tracked:Object.hasOwn(ledger.tracked,key)};
    });
    demand(papers.length>0,'No records loaded. Check the checkout and adapter.');
    return {head:git('rev-parse','HEAD'),dirty:!!git('status','--porcelain'),papers};
  }finally{process.chdir(prev)}
}
function coverage(index){
  const unrecorded=index.papers.filter(p=>!p.tracked).map(p=>p.key);
  return {head:index.head,dirty:index.dirty,papers:index.papers.length,
    recorded:index.papers.length-unrecorded.length,unrecorded,
    links:Object.fromEntries(sections.map(s=>[s,index.papers.filter(p=>p.sections[s].length).length])),
    unlinked:index.papers.filter(p=>!sections.some(s=>p.sections[s].length)).map(p=>p.key)};
}

function screen(batch,index){
  demand(object(batch)&&Array.isArray(batch.items)&&Number.isSafeInteger(batch.total)&&batch.total>=0,
    'Expected one source, a query, total and items.');
  const problems=[],seen=new Map(),titles=new Map();
  if(!nonempty(batch.source)||!nonempty(batch.query))problems.push('Missing source or query');
  if(batch.total!==batch.items.length)problems.push('Row count differs from the stated total');
  if(batch.retrievalConfirmed!==true)problems.push('Retrieval not confirmed');
  const rows=batch.items.map((row,i)=>{
    const n=i+1;
    demand(object(row),'Malformed row '+n);
    const ids=idsOf(row),label=canon(row.title);
    if(row.n!==n)problems.push('Expected row number '+n);
    if(!label||!nonempty(row.title)||!ids.length)problems.push('Missing title or identifier at '+n);
    for(const id of ids){
      if(seen.has(id))problems.push('Repeated identifier at '+seen.get(id)+' and '+n);
      else seen.set(id,n);
    }
    const earlierTitle=titles.get(label);
    if(label&&!earlierTitle)titles.set(label,n);
    const papers=index?.papers||[];
    const byId=papers.filter(p=>p.ids.some(x=>ids.includes(x))).map(p=>p.key);
    const byTitle=papers.filter(p=>label&&(canon(p.title)===label||canon(p.alias)===label)).map(p=>p.key);
    const keys=[...new Set([...byId,...byTitle])];
    const differentTitle=byId.length===1&&!byTitle.includes(byId[0]);
    const decision=keys.length>1?'resolve-conflict':byId.length?'compare-editions':
      byTitle.length||earlierTitle?'check-title':index?'read-full-text':'uncompared';
    return {n,title:row.title,ids,byId,byTitle,earlierTitle,differentTitle,decision};
  });
  return {source:batch.source,query:batch.query,head:index?.head||null,dirty:index?.dirty??null,
    total:batch.total,rows,problems,batchOK:!problems.length};
}

function check(card){
  demand(object(card)&&object(card.sections),'Expected a card with sections.');
  const errors=[],holds=[];
  const need=(x,tag)=>{if(!nonempty(x))errors.push(tag)};
  for(const field of ['title','authors','edition','source'])need(card[field],field);
  if(!https(card.source))errors.push('Use a primary HTTPS source');
  if(!['full','partial','abstract'].includes(card.access))errors.push('access');
  if(card.access!=='full')holds.push('Full text or supplements missing');
  if(!Array.isArray(card.claims))errors.push('claims');
  const known=new Set(),used=new Set();
  for(const c of Array.isArray(card.claims)?card.claims:[]){
    demand(object(c),'Malformed claim');
    for(const key of ['id','statement','locator','model','equality','resources','limits'])need(c[key],'claim '+(c.id||'?')+' / '+key);
    if(known.has(c.id))errors.push('Duplicate claim '+c.id);
    known.add(c.id);
  }
  for(const key of Object.keys(card.sections))if(!sections.includes(key))errors.push('Unexpected section '+key);
  for(const key of sections){
    const row=card.sections[key];
    if(!object(row)||!choices.includes(row.decision)){errors.push(key+' / decision');continue}
    need(row.reason,key+' / reason');
    if(row.decision==='hold')holds.push(key);
    if(!Array.isArray(row.claims)){errors.push(key+' / claims');continue}
    if(['include','support'].includes(row.decision)&&!row.claims.length)errors.push(key+' / missing claim');
    for(const id of row.claims){
      if(!known.has(id))errors.push(key+' / unknown claim '+id);
      used.add(id);
    }
  }
  for(const id of known)if(!used.has(id))errors.push('Unmapped claim '+id);
  if(!sections.some(k=>['include','support'].includes(card.sections[k]?.decision)))holds.push('No positive link');
  return {status:errors.length?'INVALID':holds.length?'HOLD':'READY_FOR_REVIEW',errors,holds,
    digest:createHash('sha256').update(JSON.stringify(card)).digest('hex'),
    meaning:'Structure only. Independent source review remains separate.'};
}
function run([cmd,file,dir,...extra]){
  if(cmd==='help'||cmd==='--help'||!cmd){
    console.log('node zoo.cjs example | template | check CARD.json | screen BATCH.json [TRUSTED_ZOO] | inventory TRUSTED_ZOO | coverage TRUSTED_ZOO');
    return;
  }
  if(extra.length||dir&&cmd!=='screen')throw Error('Unexpected arguments. Use help.');
  if(cmd==='example'||cmd==='template'){
    demand(!file,'Use shell redirection for a new output file.');
    const sample=read(path.join(__dirname,'../references/selinger.json'));
    if(cmd==='example')return out(sample);
    const blank=o=>Object.fromEntries(Object.keys(o).map(k=>[k,'']));
    return out({...blank(sample),access:'partial',claims:[blank(sample.claims[0])],
      sections:Object.fromEntries(sections.map(k=>[k,{decision:'hold',claims:[],reason:''}]))});
  }
  if(cmd==='check'||cmd==='screen'){
    demand(file,'Supply a JSON file or - for stdin');
    const data=read(file);
    const result=cmd==='check'?check(data):screen(data,dir?inventory(dir):null);
    out(result);
    if(cmd==='check'?result.status!=='READY_FOR_REVIEW':!result.batchOK)process.exitCode=1;
    return;
  }
  if(cmd==='inventory'||cmd==='coverage'){
    const index=inventory(file);
    return out(cmd==='coverage'?coverage(index):index);
  }
  throw Error('Unknown command. Use help.');
}
module.exports={check,screen,idOf};
if(require.main===module)try{run(process.argv.slice(2))}catch(e){console.error(e.message);process.exitCode=2}
