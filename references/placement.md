# Placement decisions

Read one theorem at a time. Preserve its quantifiers. Write each displayed result as a short sentence with conditions, outcome and locator.

| Section | Include when the source contributes | Check before accepting |
|---|---|---|
| Circuit families | A model, generator set, semantic image or relationship between fragments | State dimension, gate set, arbitrary versus fixed width and structural operations. Distinguish bits, qubits, modular and finite-field qudits, optical modes and paths. |
| Rewrite rules | A sound circuit identity or explicit schema | Preserve controls, gate order, orientation, scalar, side conditions and original labels. Identify selected examples, rule families and the full set separately. Credit the diagram source and the later corrected or adapted result. |
| Completeness | A proof that the equations derive every equality in a specified language and semantics | Distinguish universal generation, soundness, completeness, independence and minimum number of equations. Separate bounded results, matrix presentations, circuit presentations and diagram languages. |
| Synthesis | A target-to-circuit construction, characterisation, lower bound or obstruction | State target, allowed gates, exact equality or approximation with metric and tolerance, connectivity, workspace, measurements, cost unit and quantifier. Distinguish an upper bound from an optimum. |
| Normal forms | A named representation with an explicit construction or reduction | State existence, uniqueness, optimality and resource bounds separately. Distinguish a fixed number of blocks from parallel depth. Link earlier definitions and later uses independently. |
| Open problems | A question, conjecture or direction the source explicitly states | Cite the earliest supported attribution and read later work. Compare hypotheses. Mark partial progress, resolution or uncertainty. Keep a new research suggestion separate from an attributed problem. |

## Assumption checks

- Compare exact equality, equality up to global phase, equality up to Pauli correction and equality on a specified input subspace. Record which is proved.
- Track clean, dirty, borrowed and returned ancillas. Distinguish garbage outputs, discarded wires and postselection. Match primary-output equality to the actual model.
- Check every small-dimension exception and width threshold. Avoid lifting a result for a single prime or three wires to all dimensions or widths.
- Separate a numerical test, formal proof, and human review. Tie verification to a specific result, edition and proof artifact. Leave existing badges unchanged without new, independently validated evidence.
- For an inherited rule, verify both the original and the adapted diagram. Check reverse navigation and preserve the original citation if the host presentation changes.

## Worked boundary

Read [Selinger, arXiv:1210.0974v2](https://arxiv.org/abs/1210.0974v2) and compare [the journal record](https://doi.org/10.1103/PhysRevA.87.042302). Figure 1 on PDF p. 2 shows the CCZ phase circuit. Equation (4) supplies the target Hadamards for Toffoli. Theorem 4.1 on p. 3 needs a restricted base gate set. Theorem 5.1 on p. 4 rules out the tempting extension to every Clifford+T circuit. The [sample card](selinger.json) illustrates the six decisions for selected results. It leaves out the controlled gates in Section 3. The example deliberately leaves a historical question on hold.

## Using a different catalogue

Take a paper that introduces a decoder and times it on a device. You might file its inference method under **Decoding** and its measured response time under **Architecture** if your catalogue groups results by what was evaluated. Keep the two claims separate. Link each to its own evidence and follow the catalogue’s policy on secondary links.
