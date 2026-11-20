# Find the Safest Path in a Grid

- **LeetCode:** [2812. Find the Safest Path in a Grid](https://leetcode.com/problems/find-the-safest-path-in-a-grid)
- **Difficulty:** Medium
- **Topics:** Array, Binary Search, Breadth-First Search, Union-Find, Heap (Priority Queue), Matrix

## Problem

A cell holding a thief has safeness 0, and every other cell's safeness is its Manhattan distance to the nearest thief. Walking from the top-left cell to the bottom-right cell through side-adjacent cells, maximize the smallest safeness encountered along the path.

This repository uses a JSON stdin/stdout adapter so the original function or data-structure task can run in the desktop arena. This short prompt excerpt is linked above; consult the original page for diagrams and additional notes.

## Input

One JSON array containing the function arguments in the listed order. Arrays, matrices, strings, numbers, and null values use JSON syntax.

Function arguments:

- `grid`: integer[][]

Return type: integer.

## Output

Print the function result as one compact JSON value. For in-place questions, print the resulting mutated value.

## Constraints

- The grid is square with side length between 1 and 400.
- Every cell is 0 (empty) or 1 (contains a thief).
- There is at least one thief in the grid.

## Tests

Sample cases match the public examples. Judge cases were generated for this repository from a reference solution and are not LeetCode's private judge data. JSON output must be compact and use the canonical order shown in the expected-output files.
