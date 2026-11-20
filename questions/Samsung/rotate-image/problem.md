# Rotate Image

- **LeetCode:** [48. Rotate Image](https://leetcode.com/problems/rotate-image)
- **Difficulty:** Medium
- **Topics:** Array, Math, Matrix

## Problem

Given an n x n matrix representing an image, rotate it 90 degrees clockwise in place and return the rotated matrix. The rotation must be performed by modifying the given matrix rather than building a second one.

This repository uses a JSON stdin/stdout adapter so the original function or data-structure task can run in the desktop arena. This short prompt excerpt is linked above; consult the original page for diagrams and additional notes.

## Input

One JSON array containing the function arguments in the listed order. Arrays, matrices, strings, numbers, and null values use JSON syntax.

Function arguments:

- `matrix`: integer[][]

Return type: integer[][].

## Output

Print the function result as one compact JSON value. For in-place questions, print the resulting mutated value.

## Constraints

- n == matrix.length == matrix[i].length
- 1 <= n <= 20
- -1000 <= matrix[i][j] <= 1000

## Tests

Sample cases match the public examples. Judge cases were generated for this repository from a reference solution and are not LeetCode's private judge data. JSON output must be compact and use the canonical order shown in the expected-output files.
