# Minimum Path Sum

- **LeetCode:** [64. Minimum Path Sum](https://leetcode.com/problems/minimum-path-sum)
- **Difficulty:** Medium
- **Topics:** Array, Dynamic Programming, Matrix

## Problem

A grid of non-negative numbers is given. Starting at the top-left cell and moving only right or down at each step, find the path to the bottom-right cell whose values sum to the smallest possible total. Report that minimum sum; the grid always has at least one row and one column.

This repository uses a JSON stdin/stdout adapter so the original function or data-structure task can run in the desktop arena. This short prompt excerpt is linked above; consult the original page for diagrams and additional notes.

## Input

One JSON array containing the function arguments in the listed order. Arrays, matrices, strings, numbers, and null values use JSON syntax.

Function arguments:

- `grid`: integer[][]

Return type: integer.

## Output

Print the function result as one compact JSON value. For in-place questions, print the resulting mutated value.

## Constraints

- 1 <= grid.length <= 200
- 1 <= grid[i].length <= 200
- 0 <= grid[i][j] <= 200

## Tests

Sample cases match the public examples. Judge cases were generated for this repository from a reference solution and are not LeetCode's private judge data. JSON output must be compact and use the canonical order shown in the expected-output files.
