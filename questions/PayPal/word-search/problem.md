# Word Search

- **LeetCode:** [79. Word Search](https://leetcode.com/problems/word-search)
- **Difficulty:** Medium
- **Topics:** Array, String, Backtracking, Depth-First Search, Matrix

## Problem

Given a rectangular grid of letters and a target word, decide whether the word can be traced through cells that are horizontally or vertically adjacent. A single trace may not reuse a cell, and it may turn in any direction as often as needed. Return false when no such trace exists.

This repository uses a JSON stdin/stdout adapter so the original function or data-structure task can run in the desktop arena. This short prompt excerpt is linked above; consult the original page for diagrams and additional notes.

## Input

One JSON array containing the function arguments in the listed order. Arrays, matrices, strings, numbers, and null values use JSON syntax.

Function arguments:

- `board`: character[][]
- `word`: string

Return type: boolean.

## Output

Print the function result as one compact JSON value. For in-place questions, print the resulting mutated value.

## Constraints

- 1 <= board.length <= 6
- 1 <= board[i].length <= 6
- board[i][j] is an English letter
- 1 <= word.length <= 15
- word consists of English letters

## Tests

Sample cases match the public examples. Judge cases were generated for this repository from a reference solution and are not LeetCode's private judge data. JSON output must be compact and use the canonical order shown in the expected-output files.
