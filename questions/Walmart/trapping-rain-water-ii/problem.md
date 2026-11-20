# Trapping Rain Water II

- **LeetCode:** [407. Trapping Rain Water II](https://leetcode.com/problems/trapping-rain-water-ii)
- **Difficulty:** Hard
- **Topics:** Array, Breadth-First Search, Heap (Priority Queue), Matrix

## Problem

Given a 2D height map, compute how much rainwater is trapped among its cells. Water can flow to the border and out, so a cell holds water only when a wall of higher cells surrounds it. Return the total trapped volume.

This repository uses a JSON stdin/stdout adapter so the original function or data-structure task can run in the desktop arena. This short prompt excerpt is linked above; consult the original page for diagrams and additional notes.

## Input

One JSON array containing the function arguments in the listed order. Arrays, matrices, strings, numbers, and null values use JSON syntax.

Function arguments:

- `heightMap`: integer[][]

Return type: integer.

## Output

Print the function result as one compact JSON value. For in-place questions, print the resulting mutated value.

## Constraints

- 1 <= m, n <= 200
- 0 <= heightMap[i][j] <= 2 * 10^4

## Tests

Sample cases match the public examples. Judge cases were generated for this repository from a reference solution and are not LeetCode's private judge data. JSON output must be compact and use the canonical order shown in the expected-output files.
