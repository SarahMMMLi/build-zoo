# Local commands

The instructions work with just a paper. For optional command-line checks use Node.js 20 or later, with no package installation. Run these examples from the skill folder. A command given a checkout loads JavaScript from that checkout. Only supply trusted local code. The helpers do not fetch papers, submit changes or modify the catalogue.

For a different catalogue, use its own review format. You can still run `screen` on a list of papers without a checkout. Keep a separate list of results linked to each paper. The card checker, checkout comparison, inventory and coverage tools are specific to the Quantum Circuit Zoo.

## One paper

Choose fresh output paths. The JSON is a portable review card, separate from the website’s draft format.

```sh
node scripts/zoo.cjs template
node scripts/zoo.cjs example
node --test scripts/test.cjs
node scripts/zoo.cjs check references/selinger.json  # Expected HOLD, exit 1. The open question needs follow-up.
```

Use the template fields or follow the example. Place private drafts outside this skill and the project. Set access to full, partial or abstract. Give each claim its own stable ID and reference it in the appropriate sections. A card with an outstanding question, including the example, returns HOLD with exit code 1. Retain the hold until its reason is resolved. An incomplete structure returns INVALID with code 1. Malformed input or a runtime error returns 2. READY_FOR_REVIEW returns 0. Check the actual paper independently even when the structure passes. The digest identifies the parsed card only.

## Literature scan

Read one captured page sequence for one query at a time. Supply source, query, reported total, retrievalConfirmed and items numbered consecutively from one. Set retrievalConfirmed only after checking retrieval. Provide a title and an arXiv ID, DOI or stable HTTPS URL for every record. Treat a title conflict as a manual comparison.

```sh
node scripts/zoo.cjs screen references/batch.json
node scripts/zoo.cjs screen references/batch.json /path/to/quantum-circuit-zoo
node scripts/zoo.cjs inventory /path/to/quantum-circuit-zoo
node scripts/zoo.cjs coverage /path/to/quantum-circuit-zoo
```

Without a checkout, expect uncompared rows or possible same-title matches within the batch. With a trusted checkout, the example should match two known papers. A failed batch has a retrieval, identity or numbering problem. A successful batch still needs human or agent assessment of each match. Coverage counts links and recorded decisions only.

## Optional Zoo contribution

Use the current repository’s own guide in a trusted, isolated checkout. From its root, choose a fresh path outside the project. Get the existing key from inventory for legacy identifiers or DOI-only papers. Use the project-native draft for all following steps.

```sh
node scripts/update-paper.cjs report nf12100974
node scripts/update-paper.cjs init nf12100974 > ../draft.json
```

Complete the native draft with the actual new content. Then preview it in memory.

```sh
node scripts/update-paper.cjs plan ../draft.json > ../review.json
```

Reconcile generated IDs with the paper. Fill exclusions and proof dependencies. Only for an authorised local edit, apply the completed plan to the isolated checkout. The first command below writes project files.

```sh
node scripts/update-paper.cjs apply ../review.json
node scripts/update-paper.cjs check
node --test scripts/*.test.cjs
node verify_paper_pages.cjs --audit
node verify_rule_search.cjs
node verify_site_search.cjs
node verify_performance.cjs
git diff --check
```

Run the other relevant checks listed in the checkout, including equation verification for changed diagrams. Test DOI, DOI URL, arXiv and title lookups and confirm the exact linked rows. Check both direct and adapted sources. Where the checkout supports it, run PERF_BASE with the full base commit ID against a locally committed candidate for cache comparison. Preserve all performance thresholds and formula assumptions. For publication, follow the separate review procedure.
