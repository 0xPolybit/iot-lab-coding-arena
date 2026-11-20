# Matrix Similarity After Cyclic Shifts

- **LeetCode:** [2946. Matrix Similarity After Cyclic Shifts](https://leetcode.com/problems/matrix-similarity-after-cyclic-shifts)
- **Difficulty:** Easy
- **Topics:** Array, Math, Matrix, Simulation

## Problem

On each operation, shift every even-indexed row left by one and every odd-indexed row right by one, cyclically. Return whether the matrix is unchanged after k operations.

This repository uses a JSON stdin/stdout adapter so the original function or data-structure task can run in the desktop arena. This short prompt excerpt is linked above; consult the original page for diagrams and additional notes.

## Input

One JSON array containing the function arguments in the listed order. Arrays, matrices, strings, numbers, and null values use JSON syntax.

Function arguments:

- `mat`: integer[][]
- `k`: integer

Return type: boolean.

## Output

Print the function result as one compact JSON value.

## Constraints

- 1 <= mat.length, mat[i].length <= 25
- 1 <= mat[i][j] <= 25
- 1 <= k <= 50

## Tests

Sample cases match the public examples. Judge cases were generated for this repository from a reference solution and are not LeetCode's private judge data. JSON output must be compact and use the canonical order shown in the expected-output files.
