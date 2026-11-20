# Number of Islands

- **LeetCode:** [200. Number of Islands](https://leetcode.com/problems/number-of-islands)
- **Difficulty:** Medium
- **Topics:** Array, Depth-First Search, Breadth-First Search, Union-Find, Matrix

## Problem

Count connected groups of land cells in a rectangular grid. Land cells connect only horizontally or vertically; diagonal contact does not join two groups.

This repository uses a JSON stdin/stdout adapter so the original function or data-structure task can run in the desktop arena. This short prompt excerpt is linked above; consult the original page for diagrams and additional notes.

## Input

One JSON array containing the function arguments in the listed order. Arrays, matrices, strings, numbers, and null values use JSON syntax.

Function arguments:

- `grid`: character[][]

Return type: integer

## Output

Print the function result as one compact JSON value. For in-place questions, print the resulting mutated value.

## Constraints

- m == grid.length
- n == grid[i].length
- 1 <= m, n <= 300
- grid[i][j] is either 0 or 1, represented as a one-character string.

## Tests

Sample cases match the public examples. Judge cases were generated for this repository from a reference solution and are not LeetCode's private judge data. JSON output must be compact and use the canonical order shown in the expected-output files.
