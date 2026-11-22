# Swim in Rising Water

- **LeetCode:** [778. Swim in Rising Water](https://leetcode.com/problems/swim-in-rising-water)
- **Difficulty:** Hard
- **Topics:** Array, Binary Search, Depth-First Search, Breadth-First Search, Union-Find, Minimax, Heap (Priority Queue), Matrix, Dijkstra's Algorithm
- **Method:** `swimInWater`

## Problem

The n x n grid gives an elevation for every cell, and all elevations are different. At time t the water level equals t, and you may stand in a cell only when its elevation is at most t. You can move up, down, left or right between cells, and waiting costs nothing. Return the earliest time at which you can travel from the top-left cell to the bottom-right cell.

This repository uses a JSON stdin/stdout adapter so the original function or data-structure task can run in the desktop arena. This short prompt excerpt is linked above; consult the original page for diagrams and additional notes.

## Input

One JSON array containing the function arguments in the listed order. Arrays, matrices, strings, numbers, and null values use JSON syntax.

Function arguments:

- `grid`: integer[][]

Return type: integer.

## Output

Print the function result as one compact JSON value. For in-place questions, print the resulting mutated value.

## Constraints

- n == grid.length == grid[i].length
- 1 <= n <= 50
- 0 <= grid[i][j] < n^2
- Every value in grid is different.

## Tests

Sample cases match the public examples. Judge cases were generated for this repository from a reference solution and are not LeetCode's private judge data. JSON output must be compact and use the canonical order shown in the expected-output files.
