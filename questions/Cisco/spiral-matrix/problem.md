# Spiral Matrix

- **LeetCode:** [54. Spiral Matrix](https://leetcode.com/problems/spiral-matrix)
- **Difficulty:** Medium
- **Topics:** Array, Matrix, Simulation

## Problem

Read the entries of a rectangular matrix in clockwise spiral order, beginning at the top-left corner and moving right along the first row, then down the last column, and so on toward the center. Return the values in the order they are visited.

This repository uses a JSON stdin/stdout adapter so the original function or data-structure task can run in the desktop arena. This short prompt excerpt is linked above; consult the original page for diagrams and additional notes.

## Input

One JSON array containing the function arguments in the listed order. Arrays, matrices, strings, numbers, and null values use JSON syntax.

Function arguments:

- `matrix`: integer[][]

Return type: integer[].

## Output

Print the function result as one compact JSON value. For in-place questions, print the resulting mutated value.

## Constraints

- m == matrix.length
- n == matrix[i].length
- 1 <= m, n <= 10
- -100 <= matrix[i][j] <= 100

## Tests

Sample cases match the public examples. Judge cases were generated for this repository from a reference solution and are not LeetCode's private judge data. JSON output must be compact and use the canonical order shown in the expected-output files.
