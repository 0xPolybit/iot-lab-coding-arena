# Shortest Path in Binary Matrix

- **LeetCode:** [1091. Shortest Path in Binary Matrix](https://leetcode.com/problems/shortest-path-in-binary-matrix)
- **Difficulty:** Medium
- **Topics:** Array, Breadth-First Search, Matrix

## Problem

A square matrix of 0 and 1 cells describes a grid where 0 is walkable and 1 is blocked. Starting from the top-left cell, move in the eight compass directions through walkable cells to reach the bottom-right cell. Return the number of cells on the shortest such path, or -1 when no path exists.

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
- 1 <= n <= 100
- grid[i][j] is 0 or 1

## Tests

Sample cases match the public examples. Judge cases were generated for this repository from a reference solution and are not LeetCode's private judge data. JSON output must be compact and use the canonical order shown in the expected-output files.
