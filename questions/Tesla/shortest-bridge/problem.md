# Shortest Bridge

- **LeetCode:** [934. Shortest Bridge](https://leetcode.com/problems/shortest-bridge)
- **Difficulty:** Medium
- **Topics:** Array, Depth-First Search, Breadth-First Search, Matrix

## Problem

A square grid holds exactly two islands made of 1 cells connected in four directions. Find the fewest water cells that must be turned into land so the two islands become one.

This repository uses a JSON stdin/stdout adapter so the original function or data-structure task can run in the desktop arena. This short prompt excerpt is linked above; consult the original page for diagrams and additional notes.

## Input

One JSON array containing the function arguments in the listed order. Arrays, matrices, strings, numbers, and null values use JSON syntax.

Function arguments:

- `grid`: integer[][]

Return type: integer.

## Output

Print the function result as one compact JSON value. For in-place questions, print the resulting mutated value.

## Constraints

- `n == grid.length == grid[i].length`
- `2 <= n <= 100`
- `grid[i][j]` is `0` or `1`.
- The grid contains exactly two islands.

## Tests

Sample cases match the public examples. Judge cases were generated for this repository from a reference solution and are not LeetCode's private judge data. JSON output must be compact and use the canonical order shown in the expected-output files.
