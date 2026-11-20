# Largest 1-Bordered Square

- **LeetCode:** [1139. Largest 1-Bordered Square](https://leetcode.com/problems/largest-1-bordered-square)
- **Difficulty:** Medium
- **Topics:** Array, Dynamic Programming, Matrix

## Problem

Given a binary matrix, find the largest square subgrid whose four borders are made entirely of 1s. Return the number of cells in that square, or 0 when no such square exists.

This repository uses a JSON stdin/stdout adapter so the original function or data-structure task can run in the desktop arena. This short prompt excerpt is linked above; consult the original page for diagrams and additional notes.

## Input

One JSON array containing the function arguments in the listed order. Arrays, matrices, strings, numbers, and null values use JSON syntax.

Function arguments:

- `grid`: integer[][]

Return type: integer.

## Output

Print the function result as one compact JSON value. For in-place questions, print the resulting mutated value.

## Constraints

- 1 <= grid.length <= 100
- 1 <= grid[0].length <= 100
- grid[i][j] is 0 or 1

## Tests

Sample cases match the public examples. Judge cases were generated for this repository from a reference solution and are not LeetCode's private judge data. JSON output must be compact and use the canonical order shown in the expected-output files.
