# Number of Enclaves

- **LeetCode:** [1020. Number of Enclaves](https://leetcode.com/problems/number-of-enclaves)
- **Difficulty:** Medium
- **Topics:** Array, Depth-First Search, Breadth-First Search, Union-Find, Matrix
- **Method:** `numEnclaves`

## Problem

The binary grid marks land cells with 1 and sea cells with 0. A walker moves between orthogonally adjacent land cells, and it can walk off the grid from any land cell on the boundary. Count the land cells from which the walker can never walk off the grid.

This repository uses a JSON stdin/stdout adapter so the original function or data-structure task can run in the desktop arena. This short prompt excerpt is linked above; consult the original page for diagrams and additional notes.

## Input

One JSON array containing the function arguments in the listed order. Arrays, matrices, strings, numbers, and null values use JSON syntax.

Function arguments:

- `grid`: integer[][]

Return type: integer.

## Output

Print the function result as one compact JSON value. For in-place questions, print the resulting mutated value.

## Constraints

- m == grid.length
- n == grid[i].length
- 1 <= m, n <= 500
- grid[i][j] is either 0 or 1.

## Tests

Sample cases match the public examples. Judge cases were generated for this repository from a reference solution and are not LeetCode's private judge data. JSON output must be compact and use the canonical order shown in the expected-output files.
