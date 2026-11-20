# Valid Sudoku

- **LeetCode:** [36. Valid Sudoku](https://leetcode.com/problems/valid-sudoku)
- **Difficulty:** Medium
- **Topics:** Array, Hash Table, Matrix

## Problem

Check whether the filled cells in a 9 by 9 Sudoku board obey the row, column, and 3 by 3 box rules. Empty cells are marked with a period, and a partial board does not need to be solvable.

This repository uses a JSON stdin/stdout adapter so the original function or data-structure task can run in the desktop arena. This short prompt excerpt is linked above; consult the original page for diagrams and additional notes.

## Input

One JSON array containing the function arguments in the listed order. Arrays, matrices, strings, numbers, and null values use JSON syntax.

Function arguments:

- `board`: character[][]

Return type: boolean

## Output

Print the function result as one compact JSON value. For in-place questions, print the resulting mutated value.

## Constraints

- board.length == 9
- board[i].length == 9
- Each board cell is a digit from 1 through 9 or a period.

## Tests

Sample cases match the public examples. Judge cases were generated for this repository from a reference solution and are not LeetCode's private judge data. JSON output must be compact and use the canonical order shown in the expected-output files.
