# Valid Sudoku

- **LeetCode:** [36. Valid Sudoku](https://leetcode.com/problems/valid-sudoku/)
- **Difficulty:** Medium
- **Topics:** Array, Hash Table, Matrix

## Problem

Determine whether a partially filled 9-by-9 Sudoku board is valid. Among the filled cells, no digit may repeat within a row, a column, or a 3-by-3 sub-box. Empty cells do not affect validity; a valid board is not required to be solvable.

This is a concise paraphrase; see LeetCode for the canonical statement.

## Input

Nine lines, each containing exactly nine characters: digits `1` through `9` or `.` for an empty cell.

## Output

Print `true` if the board is valid, otherwise print `false`.

## Constraints

- The board has exactly 9 rows and 9 columns.
- Each cell is a digit from `1` to `9` or `.`.

## Tests

Generated cases include valid partial/full boards and row, column, and sub-box duplicates. See `sample-01.in/.out` through `sample-03.in/.out` and `judge-01.in/.out` through `judge-04.in/.out`.
