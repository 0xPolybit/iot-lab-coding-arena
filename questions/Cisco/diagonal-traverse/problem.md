# Diagonal Traverse

- **LeetCode:** [498. Diagonal Traverse](https://leetcode.com/problems/diagonal-traverse)
- **Difficulty:** Medium
- **Topics:** Array, Matrix, Simulation

## Problem

Walk a rectangular matrix diagonally. Start at the top-left cell, move up-right, then switch to down-left on the next diagonal, alternating direction each time. Return the values in visit order.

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
- 1 <= m, n <= 10^4
- 1 <= m * n <= 10^4
- -10^5 <= matrix[i][j] <= 10^5

## Tests

Sample cases match the public examples. Judge cases were generated for this repository from a reference solution and are not LeetCode's private judge data. JSON output must be compact and use the canonical order shown in the expected-output files.
