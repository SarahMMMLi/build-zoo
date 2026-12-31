'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const {idOf,screen,check}=require('./zoo.cjs');
const paper=require('../references/selinger.json');
const batch=require('../references/batch.json');
const copy=x=>structuredClone(x);
function complete(){
  const p=copy(paper);
  p.sections.openProblems={decision:'exclude',reason:'Fixture for a synthesis-only request with no question entry.',claims:[]};
  return p;
}
test('stable identifiers retain old arXiv namespaces and DOI suffixes',()=>{
  for(const s of ['1210.0974','arXiv:1210.0974v2','https://arxiv.org/pdf/1210.0974v2.pdf#page=2'])
    assert.equal(idOf(s),'arxiv:1210.0974');
  assert.equal(idOf('https://arxiv.org/abs/quant-ph/9503016v1'),'arxiv:quant-ph/9503016');
  assert.equal(idOf('https://doi.org/10.1103/PhysRevA.87.042302'),idOf('doi: 10.1103/physreva.87.042302'));
  assert.notEqual(idOf('10.1234/abc.6'),idOf('10.1234/abc.60'));
  assert.equal(idOf('https://arxiv.org/abs/not-an-id'),'');
});
test('successful import does not claim that a paper is new',()=>{
  const result=screen(batch);
  assert(result.batchOK);
  assert.equal(result.rows[0].decision,'uncompared');
  const index={papers:[{key:'a',title:paper.title,ids:[idOf(paper.source)]},
    {key:'b',title:batch.items[1].title,ids:[idOf(batch.items[1].id)]}]};
  assert.equal(screen(batch,index).rows[0].decision,'compare-editions');
  const bad=copy(batch);
  bad.items[0].title=batch.items[1].title;
  assert.equal(screen(bad,index).rows[0].decision,'resolve-conflict');
});
test('missing pages, repeated identifiers and failed zero-result retrieval are detected',()=>{
  for(const mutate of [b=>b.total++,b=>b.items[1].n++,b=>b.items[1].id='1210.0974',b=>b.items[0].title='']){
    const b=copy(batch);mutate(b);assert.equal(screen(b).batchOK,false);
  }
  const empty={...batch,total:0,items:[]};
  assert(screen(empty).batchOK);
  assert(!screen({...empty,retrievalConfirmed:false}).batchOK);
});
test('hold on historical question or limited access',()=>{
  assert.equal(check(paper).status,'HOLD');
  assert.deepEqual(check(paper).holds,['openProblems']);
  assert.equal(check(complete()).status,'READY_FOR_REVIEW');
  for(const access of ['abstract','partial'])assert.equal(check({...complete(),access}).status,'HOLD');
});
test('damaged records fail and a changed assumption alters the digest',()=>{
  for(const mutate of [p=>delete p.sections.rules,p=>p.sections.completeness.reason='TBD',
    p=>p.claims[0].locator='',p=>p.claims[0].equality='',p=>p.claims[0].resources='',
    p=>p.sections.rules.claims=['bad-id'],p=>p.sections.families.claims=[],
    p=>p.claims.push(copy(p.claims[0])),p=>p.source='file:///not-public']){
    const card=complete();mutate(card);assert.equal(check(card).status,'INVALID');
  }
  const edited=complete();edited.claims[0].model='Changed assumption';
  assert.notEqual(check(edited).digest,check(complete()).digest);
});
