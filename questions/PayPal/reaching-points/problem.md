# Reaching Points

- **LeetCode:** [780. Reaching Points](https://leetcode.com/problems/reaching-points)
- **Difficulty:** Hard
- **Topics:** Math, Euclidean Algorithm, Greatest Common Divisor

## Problem

Starting from the point (sx, sy), a single move replaces it with either (x, x + y) or (x + y, y). Decide whether the point (tx, ty) can be reached after any number of moves, including zero moves.

This repository uses a JSON stdin/stdout adapter so the original function or data-structure task can run in the desktop arena. This short prompt excerpt is linked above; consult the original page for diagrams and additional notes.

## Input

One JSON array containing the function arguments in the listed order. Arrays, matrices, strings, numbers, and null values use JSON syntax.

Function arguments:

- `sx`: integer
- `sy`: integer
- `tx`: integer
- `ty`: integer

Return type: boolean.

## Output

Print the function result as one compact JSON value. For in-place questions, print the resulting mutated value.

## Constraints

- 1 <= sx, sy, tx, ty <= 10^9

## Tests

Sample cases match the public examples. Judge cases were generated for this repository from a reference solution and are not LeetCode's private judge data. JSON output must be compact and use the canonical order shown in the expected-output files.
