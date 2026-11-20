# Rotting Oranges

- **LeetCode:** [994. Rotting Oranges](https://leetcode.com/problems/rotting-oranges)
- **Difficulty:** Medium
- **Topics:** Array, Breadth-First Search, Matrix

## Problem

Each minute, every fresh orange adjacent to a rotten orange becomes rotten. Given a grid of empty, fresh, and rotten cells, return the number of minutes needed to rot every fresh orange, or -1 when some fresh orange can never be reached.

This repository uses a JSON stdin/stdout adapter so the original function or data-structure task can run in the desktop arena. This short prompt excerpt is linked above; consult the original page for diagrams and additional notes.

## Input

One JSON array containing the function arguments in the listed order. Arrays, matrices, strings, numbers, and null values use JSON syntax.

Function arguments:

- `grid`: integer[][]

Return type: integer.

## Output

Print the function result as one compact JSON value. For in-place questions, print the resulting mutated value.

## Constraints

- 1 <= m, n <= 10
- grid[i][j] is 0, 1, or 2.

## Tests

Sample cases match the public examples. Judge cases were generated for this repository from a reference solution and are not LeetCode's private judge data. JSON output must be compact and use the canonical order shown in the expected-output files.
