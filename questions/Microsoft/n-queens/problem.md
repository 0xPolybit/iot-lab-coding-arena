# N-Queens

- **LeetCode:** [51. N-Queens](https://leetcode.com/problems/n-queens)
- **Difficulty:** Hard
- **Topics:** Array, Backtracking, Algorithm X

## Problem

Place n queens on an n by n chessboard so that no pair shares a row, column, or diagonal. Return all distinct boards as row strings, with the list of boards in lexicographic order. Each board is represented by its row strings, and the list of boards is sorted lexicographically.

This repository uses a JSON stdin/stdout adapter so the original function or data-structure task can run in the desktop arena. This short prompt excerpt is linked above; consult the original page for diagrams and additional notes.

## Input

One JSON array containing the function arguments in the listed order. Arrays, matrices, strings, numbers, and null values use JSON syntax.

Function arguments:

- `n`: integer

Return type: string[][].

## Output

Print the function result as one compact JSON value. For in-place questions, print the resulting mutated value.

## Constraints

- n is between 1 and 9.

## Tests

Sample cases match the public examples. Judge cases were generated for this repository from a reference solution and are not LeetCode's private judge data. JSON output must be compact and use the canonical order shown in the expected-output files.
