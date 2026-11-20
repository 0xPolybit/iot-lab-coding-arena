# Maximal Square

- **LeetCode:** [221. Maximal Square](https://leetcode.com/problems/maximal-square)
- **Difficulty:** Medium
- **Topics:** Array, Dynamic Programming, Matrix

## Problem

A rectangular matrix is filled with the characters '0' and '1'. Find the largest axis-aligned square sub-matrix that consists entirely of '1' and return its area. If no cell contains a '1', the answer is 0.

This repository uses a JSON stdin/stdout adapter so the original function or data-structure task can run in the desktop arena. This short prompt excerpt is linked above; consult the original page for diagrams and additional notes.

## Input

One JSON array containing the function arguments in the listed order. Arrays, matrices, strings, numbers, and null values use JSON syntax.

Function arguments:

- `matrix`: string[][]

Return type: integer.

## Output

Print the function result as one compact JSON value. For in-place questions, print the resulting mutated value.

## Constraints

- 1 <= matrix.length <= 300
- 1 <= matrix[i].length <= 300
- matrix[i][j] is either '0' or '1'

## Tests

Sample cases match the public examples. Judge cases were generated for this repository from a reference solution and are not LeetCode's private judge data. JSON output must be compact and use the canonical order shown in the expected-output files.
