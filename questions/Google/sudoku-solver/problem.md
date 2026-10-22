# Sudoku Solver

- **LeetCode:** [37. Sudoku Solver](https://leetcode.com/problems/sudoku-solver)
- **Difficulty:** Hard
- **Topics:** Array, Hash Table, Backtracking, Matrix, Algorithm X, Dancing Links

## Problem

Write a program to solve a Sudoku puzzle by filling the empty cells.

This repository uses a JSON stdin/stdout adapter so the original function or data-structure task can run in the desktop arena. This short prompt excerpt is linked above; consult the original page for diagrams and additional notes.

## Input

One JSON array containing the function arguments in the listed order. Arrays, matrices, strings, numbers, and null values use JSON syntax.

Function arguments:

- `board`: character[][]

Return type: void.

## Output

Print the function result as one compact JSON value. For in-place questions, print the resulting mutated value.

## Constraints

- board.length == 9
- board[i].length == 9
- board[i][j] is a digit or '.'.
- It is guaranteed that the input board has only one solution.

## Tests

Sample inputs are adapted from the public examples. Remaining public examples are included as local judge fixtures; no private LeetCode judge data is copied. JSON output must be compact and use the canonical order shown in the expected-output files.
