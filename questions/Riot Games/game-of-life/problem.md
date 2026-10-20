# Game of Life

- **LeetCode:** [289. Game of Life](https://leetcode.com/problems/game-of-life/)
- **Difficulty:** Medium
- **Topics:** Array, Matrix, Simulation

## Problem

Given a rectangular grid of live (`1`) and dead (`0`) cells, compute one simultaneous update using the eight neighboring cells around each position:

- A live cell remains live with two or three live neighbors; otherwise it dies.
- A dead cell becomes live with exactly three live neighbors; otherwise it stays dead.

Return the resulting grid after one generation. This is a concise paraphrase; see LeetCode for the canonical statement.

## Input

- The first line contains `m n`, the row and column counts.
- The next `m` lines each contain `n` space-separated values, each either `0` or `1`.

## Output

Print the updated grid using `m` lines of `n` space-separated values.

## Constraints

- `1 <= m, n <= 25`
- Every cell is `0` or `1`.

## Tests

Generated cases cover edges, a one-cell board, stable patterns, and an oscillator. See `sample-01.in/.out` through `sample-03.in/.out` and `judge-01.in/.out` through `judge-04.in/.out`.
