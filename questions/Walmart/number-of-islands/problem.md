# Number of Islands

- **LeetCode:** [200. Number of Islands](https://leetcode.com/problems/number-of-islands)
- **Difficulty:** Medium
- **Topics:** Array, Depth-First Search, Breadth-First Search, Union-Find, Matrix

## Problem

Given a rectangular grid of '1' (land) and '0' (water) cells, count the islands. An island is a maximal group of land cells connected horizontally or vertically; diagonal contact does not connect cells. Water surrounds the grid on all four sides.

This repository uses a JSON stdin/stdout adapter so the original function or data-structure task can run in the desktop arena. This short prompt excerpt is linked above; consult the original page for diagrams and additional notes.

## Input

One JSON array containing the function arguments in the listed order. Arrays, matrices, strings, numbers, and null values use JSON syntax.

Function arguments:

- `grid`: string[][]

Return type: integer.

## Output

Print the function result as one compact JSON value. For in-place questions, print the resulting mutated value.

## Constraints

- 1 <= m, n <= 300
- grid[i][j] is either '0' or '1'.

## Tests

Sample cases match the public examples. Judge cases were generated for this repository from a reference solution and are not LeetCode's private judge data. JSON output must be compact and use the canonical order shown in the expected-output files.
