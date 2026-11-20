# Maximal Square

- **LeetCode:** [221. Maximal Square](https://leetcode.com/problems/maximal-square)
- **Difficulty:** Medium
- **Topics:** Array, Dynamic Programming, Matrix

## Problem

A binary matrix of character cells is given, where each cell is either 0 or 1. Find the area of the largest square sub-matrix that is filled entirely with 1 cells and return that area.

This repository uses a JSON stdin/stdout adapter so the original function or data-structure task can run in the desktop arena. This short prompt excerpt is linked above; consult the original page for diagrams and additional notes.

## Input

One JSON array containing the function arguments in the listed order. Arrays, matrices, strings, numbers, and null values use JSON syntax.

Function arguments:

- `matrix`: character[][]

Return type: integer.

## Output

Print the function result as one compact JSON value. For in-place questions, print the resulting mutated value.

## Constraints

- m == matrix.length
- n == matrix[i].length
- 1 <= m, n <= 300
- matrix[i][j] is "0" or "1"

## Tests

Sample cases match the public examples. Judge cases were generated for this repository from a reference solution and are not LeetCode's private judge data. JSON output must be compact and use the canonical order shown in the expected-output files.
