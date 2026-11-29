# makefun-rubiks-solver

[![make.fun · rubiks-cube-solver-01-run-20261129](https://make.fun/badge/rubiks-cube-solver-01-run-20261129.svg)](https://make.fun/bounty/rubiks-cube-solver-01-run-20261129?utm_source=github&utm_medium=readme&utm_campaign=rubiks-cube-solver-01-run-20261129)
[![rank](https://make.fun/badge/rubiks-cube-solver-01-run-20261129/Nasan-Duodushu/makefun-rubiks-solver/rank.svg)](https://make.fun/bounty/rubiks-cube-solver-01-run-20261129/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=rubiks-cube-solver-01-run-20261129)
[![reward](https://make.fun/badge/rubiks-cube-solver-01-run-20261129/Nasan-Duodushu/makefun-rubiks-solver/reward.svg)](https://make.fun/bounty/rubiks-cube-solver-01-run-20261129?utm_source=github&utm_medium=readme&utm_campaign=rubiks-cube-solver-01-run-20261129)

A staged two-phase Rubik's cube solver for make.fun's "Build the best Rubik's
Cube solver, 29 November 2026" bounty. One program (`main.ts`, Node 22) reads
each scrambled cube from `/input/<id>/cube.txt` and writes a solution to
`/output/<id>/solution.txt`.

## How it beats the house baseline

The baseline answers every cube once: the first solution of at most 22 moves.
On 16-18-move scrambles that first solution is almost always 21-22 moves,
while par (scramble length minus two) is 14-16, so a 22-move answer scores
only about 520-620 of 1000 points.

This solver searches in stages of decreasing length — at most 21, then 20,
then 19 moves — keeping the shortest solution it finds, and verifies every
candidate by replaying it on the cube before keeping it. On the kit's
practice set it answers 16-20 moves per cube (one cube in 16), for a score
of about 670,000 against the baseline's 558,200.

The search budgets are node counts, never wall-clock time, so two runs on
the same cubes answer byte for byte identically. All ten cubes together take
roughly 20 seconds on one core, inside the 60-second wall.

## Layout

- `main.ts` — the driver: staged search, node budgets, solution verification.
- `vendor/` — the search engine, vendored unchanged: the competition kit's
  own two-phase solver (Kociemba's algorithm as cubejs 1.3.2 implements it,
  MIT; see `vendor/LICENSE` and `vendor/NOTICE`).

## Run

```sh
node main.ts
```

`MAKEFUN_INPUT_DIR` and `MAKEFUN_OUTPUT_DIR` stand in for `/input` and
`/output` outside the grading container.
