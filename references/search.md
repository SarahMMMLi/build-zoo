# Search and coverage

## Discover candidates

1. Set a date range, inclusion test and language of interest. For a recent scan use announcement dates, cross-lists and replacements. On a first scan default to seven announcement days. On a repeat scan overlap the last two completed days. Check older month listings when the recent feed ends too soon.
2. Search [arXiv](https://arxiv.org/) across quant-ph and appropriate neighbouring categories such as cs.LO, cs.PL, cs.DM, cs.SC, math.CT and math.GR. Combine a gate or model with a contribution term. Try both spelling variants and alternative generator names. Example queries include “Clifford odd prime complete presentation” and “reversible circuits mixed polarity canonical form”.
3. Cross-check [Crossref](https://search.crossref.org/), [DBLP](https://dblp.org/), [OpenAlex](https://openalex.org/), publishers, conference proceedings, theses and author pages when relevant. Inspect references of strong matches and papers citing them. Search errata, withdrawals, journal versions and competing priority claims. Respect source access limits. If browsing is unavailable, report only the supplied evidence.
4. Keep a private line per query with source, query, filters, date, pages or cursor, reported total if known, retrieved count, failures and next cursor. For incomplete windows retain the last successful page. Distinguish an empty result from an unavailable service. If the total is unknown, record it as unknown and skip the count validator for that query.

## Resolve candidates

Match identifiers first. Compare title variants and author order, then inspect differences in scope. Strip version suffixes only for matching. Preserve the version of every cited locator. Merge only confirmed editions. Retain the distinction between a paper, an extended edition and a distinct follow-up.

For an audit, build an inventory from the loaded catalogue including dynamically generated entries. Compare each paper’s claims to every section of the target catalogue. Check direct contributions separately from background references. An empty section can be correct. An unrecorded decision is a review task. A missing result requires primary evidence.

## Keep a stopping record

For each source report retrieved rows and retrieval failures. For the combined set report distinct works, prior records, full texts examined, drafts, holds and unresolved overlaps. Report the date and source boundary. Never infer complete coverage of the web from successful enumeration of one index.
