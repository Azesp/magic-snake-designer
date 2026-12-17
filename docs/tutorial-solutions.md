# Tutorial solution coverage and contribution procedure

The authoritative inventory is `dist/tutorials.js`; each public video ID is a separate reference, not necessarily a distinct shape. Current coverage:

- 174 references; 170 single 72-piece entries, four combined/mixed entries.
- 0 reviewed source-matched recipes; 170 pending exact matching.
- 40 references have playable, independently modeled alternatives. An alternative is not a verified tutorial solution.
- 67 original designs (59 motion-sampled, eight previews); physical fit is not certified.

## Contribute a source-matched solution

1. Obtain a reliable, permitted source sequence or target geometry for the specific video ID. Record the source, the observed final shape and any uncertainty. Do not infer an exact shape from the title or thumbnail.
2. Normalize the numbering and right-hand rotation convention. Record a 71-digit target code derived from the geometry; record ordered signed turns (repeat joints when required). For a known target, try `node scripts/plan-fold.cjs <target>`. It searches a limited set of reverse moves, then checks the resulting path. Failure does not prove impossibility.
3. Verify the reconstructed model against the reference from multiple useful views and verify the full ordered sequence in the simulator at 15° intervals. Physical, continuous-motion and color/orientation claims require separate evidence.
4. Submit the recipe to `reviewedReferenceRecipes` in `dist/tutorials.js` only after independent reference comparison via normal PR review. Required fields: videoId, turns, targetCode, evidence (source description and comparison record), review (reference to independent comparison). Tests check video ID uniqueness, supported puzzle size, evidence fields, final code and sampled motion; they cannot certify the visual reference comparison automatically.
5. Run `node tests/geometry.cjs` and `node tests/editor.cjs` plus repository CI; preserve the independent governance review gate.

The two combined-puzzle examples plus combined toy accessories and mixed trophy showcase remain separately scoped. Do not label an unsupported reference as a single-snake solution.

## Original three-open-ball construction

A standard 24-wedge mathematical ball motif (see [Speedsolving wiki notation](https://www.speedsolving.com/wiki/index.php/Snake)) inspired three truncated 20-wedge groups, each with a 3×3×3 bounding extent. Two six-wedge bridges connect these groups. Candidate orientations were tested for non-overlapping stable poses, then reverse search found the 59-move path. The mathematical geometry and ordered route are checked in tests; the visual shape is an original alternative, not an observed tutorial reconstruction. No video media or source software was copied.

## Additional original constructions (PR #10 continuation)

Nine independently drawn orthogonal outlines (hammer, frying pan, suitcase, tuning fork, trophy cup, pencil holder, flower pot, twin towers and throne) were converted to 71-joint target codes and checked by the reverse planner. Four volume-bearing open coils were generated using quarter-turn motifs with varied straight-run lengths: three-tier square spiral, open vase, open lantern and open pencil-holder coils. The three-tier spiral has successive 9×9, 5×5 and 3×3 horizontal extents over its first 68 wedges and a four-wedge end; 24 turns are motion sampled. It is an open geometric alternative to the cake video, not a solid cake or a reconstruction. Pencil-holder outline and coil are both in the shape library, with the coil offered as the reference alternative. No source matching is claimed.
