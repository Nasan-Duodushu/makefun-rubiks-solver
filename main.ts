// Rubik's cube solver: staged two-phase search.
//
// The search engine is the competition kit's own two-phase solver (Kociemba's
// algorithm as cubejs implements it, MIT), vendored unchanged under vendor/
// with its LICENSE and NOTICE. What this file adds, and what beats the house
// baseline, is the search strategy around it.
//
// The baseline answers each cube once: the first solution of at most 22
// moves. That first solution is almost always 21-22 moves long, while the
// cubes here are 16-18-move scrambles, so par (scramble length minus two) is
// 14-16 and a 22-move answer scores only about 520-620 of 1000 points.
//
// This driver instead searches in stages of decreasing length, keeping the
// shortest solution it finds:
//
//   1. at most 21 moves, 2. at most 20 moves, 3. at most 19 moves.
//
// The search stops at 19 for a measured reason: on the practice set,
// 18-move searches failed after 60M nodes for every cube that had reached
// 19, while a 19-move search finds its solution in under 2M nodes for most
// cubes that have one at all. Chasing 18 would spend most of the wall on
// failures for a handful of points. (One cube did reach 16, but through the
// 19-move stage itself: the first solution a 19-cap search finds can be
// shorter than 19.)
//
// Every stage is `first: true`, so each one stops at the first solution that
// fits its length cap instead of proving that no shorter solution exists.
// That keeps the work cheap: on the practice set the three stages together
// use about 340M search nodes for ten cubes, roughly 20 seconds on one core,
// inside the 60-second wall for the whole set.
//
// The budgets are node counts, never wall-clock time, so two runs of this
// program on the same cubes answer byte for byte identically: the search
// never reads the clock or the environment to decide anything. The only
// environment reads are the input and output directory mounts, as the
// baseline uses them.
//
// Every candidate solution is replayed on a clone of the cube before it is
// kept; a candidate that does not leave the cube solved is discarded. If no
// stage finds anything (not seen on the practice set), the driver falls back
// to the baseline's own call, the first solution of at most 22 moves.

import { mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { Cube, moveName } from './vendor/cube.mjs';
import { initTables, solve } from './vendor/twophase.mjs';

const I = process.env.MAKEFUN_INPUT_DIR ?? '/input';
const O = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

/** One search stage: the length cap and the node budget that buys it. */
const STAGES = [
  { maxLength: 21, nodes: 20_000_000 },
  { maxLength: 20, nodes: 50_000_000 },
  { maxLength: 19, nodes: 32_000_000 },
];

/** The baseline's own call, kept only as a last resort. */
const FALLBACK = { maxLength: 22, nodes: 200_000_000 };

/** True when `moves` (move numbers) solves `cube` from its scrambled state. */
function solves(cube, moves) {
  return cube.clone().apply(moves).isSolved();
}

/**
 * The shortest solution this driver finds for `cube`, or null when no stage
 * and not even the fallback finds one. Stages run in order and each stage's
 * first solution is kept only when it is shorter than the best so far; a
 * stage that spends its whole node budget without a solution leaves the best
 * untouched.
 */
function bestSolution(cube) {
  let best = null;
  for (const stage of STAGES) {
    const { moves } = solve(cube, { maxLength: stage.maxLength, nodes: stage.nodes, first: true });
    if (moves !== null && (best === null || moves.length < best.length) && solves(cube, moves)) {
      best = moves;
    }
  }
  if (best === null) {
    const { moves } = solve(cube, { maxLength: FALLBACK.maxLength, nodes: FALLBACK.nodes, first: true });
    if (moves !== null && solves(cube, moves)) best = moves;
  }
  return best;
}

initTables();
for (const id of readdirSync(I).sort()) {
  const cube = Cube.fromFacelets(readFileSync(join(I, id, 'cube.txt'), 'utf8').trim());
  if (cube === null) throw new Error(`${id}/cube.txt names no cube`);
  const moves = bestSolution(cube);
  mkdirSync(join(O, id), { recursive: true });
  writeFileSync(join(O, id, 'solution.txt'), (moves ?? []).map(moveName).join(' ') + '\n');
}
