# Build Zoo

Which result can I use for my circuit? Do I need clean ancillas? Where did the authors prove it?

I kept asking these questions while curating the [Quantum Circuit Zoo](https://qc-outreach.github.io/quantum-circuit-zoo/). So I built this skill. Give it a paper and it drafts an entry for each result, with the assumptions and a link back to the evidence. You decide what to publish.

## Install in Codex

Run this once in your terminal.

```sh
git clone https://github.com/SarahMMMLi/build-zoo.git ~/.agents/skills/build-zoo
```

If `$build-zoo` doesn’t appear, restart Codex.

## Try it

Paste either prompt into Codex. The scan needs web access. For a single paper, you can also attach the PDF.

> Use $build-zoo to map [Selinger’s paper (arXiv:1210.0974v2)](https://arxiv.org/abs/1210.0974v2) across the six Zoo sections. His T-depth-one Toffoli uses four ancillas. Does he prove that four are necessary? Show me where to look.

> Use $build-zoo to scan the last seven days of arXiv for qudit Clifford rewrites. Group versions of the same paper and tell me what you couldn’t check.

Building your own catalogue? Share your categories and a sample entry with the prompt. The [optional checks](references/commands.md) use the Quantum Circuit Zoo’s format.

If you spot a missing assumption, please [open an issue](https://github.com/SarahMMMLi/build-zoo/issues) with the paper and page number.
