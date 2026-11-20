# Word Search

- **LeetCode:** [79. Word Search](https://leetcode.com/problems/word-search)
- **Difficulty:** Medium
- **Topics:** Array, String, Backtracking, Depth-First Search, Matrix

## Problem

A grid of letters and a target word are given. Decide whether the word can be spelled by moving between horizontally or vertically adjacent cells, starting anywhere. A cell may be visited at most once while spelling a single word, and case matters.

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

- `1 <= m, n <= 6`
- `1 <= word.length <= 15`
- `board[i][j]` and `word` contain only English letters.

## Tests

Sample cases match the public examples. Judge cases were generated for this repository from a reference solution and are not LeetCode's private judge data. JSON output must be compact and use the canonical order shown in the expected-output files.
