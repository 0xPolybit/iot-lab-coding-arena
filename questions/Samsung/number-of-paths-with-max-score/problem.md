# Number of Paths with Max Score

- **LeetCode:** [1301. Number of Paths with Max Score](https://leetcode.com/problems/number-of-paths-with-max-score)
- **Difficulty:** Hard
- **Topics:** Array, Dynamic Programming, Matrix

## Problem

A square board has a start cell 'S' in the bottom-right corner and an end cell 'E' in the top-left corner. All other cells are either a digit or an obstacle 'X'. From any cell you may move up, left, or diagonally up-left onto a non-obstacle cell. Return the maximum digit sum along a path from S to E, together with the number of paths achieving it modulo 10^9+7, or [0, 0] when no path exists.

This repository uses a JSON stdin/stdout adapter so the original function or data-structure task can run in the desktop arena. This short prompt excerpt is linked above; consult the original page for diagrams and additional notes.

## Input

One JSON array containing the function arguments in the listed order. Arrays, matrices, strings, numbers, and null values use JSON syntax.

Function arguments:

- `board`: string[]

Return type: integer[].

## Output

Print the function result as one compact JSON value. For in-place questions, print the resulting mutated value.

## Constraints

- 2 <= board.length == board[i].length <= 100
- board[i][j] is a digit from '1' to '9', 'S', 'E', or 'X'.
- board[0][0] == 'E' and board[n-1][n-1] == 'S'.

## Tests

Sample cases match the public examples. Judge cases were generated for this repository from a reference solution and are not LeetCode's private judge data. JSON output must be compact and use the canonical order shown in the expected-output files.
