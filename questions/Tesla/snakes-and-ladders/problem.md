# Snakes and Ladders

- **LeetCode:** [909. Snakes and Ladders](https://leetcode.com/problems/snakes-and-ladders)
- **Difficulty:** Medium
- **Topics:** Array, Breadth-First Search, Matrix

## Problem

A square board is numbered in boustrophedon order from the bottom-left corner. Starting on square 1, each roll of a six-sided die advances you, and any snake or ladder on the landing square moves you once to its destination. Return the fewest rolls needed to reach the last square, or -1 if it cannot be reached.

This repository uses a JSON stdin/stdout adapter so the original function or data-structure task can run in the desktop arena. This short prompt excerpt is linked above; consult the original page for diagrams and additional notes.

## Input

One JSON array containing the function arguments in the listed order. Arrays, matrices, strings, numbers, and null values use JSON syntax.

Function arguments:

- `board`: integer[][]

Return type: integer.

## Output

Print the function result as one compact JSON value. For in-place questions, print the resulting mutated value.

## Constraints

- `n == board.length == board[i].length`
- `2 <= n <= 20`
- `board[i][j]` is `-1` or a value between `1` and `n^2`.
- Squares `1` and `n^2` never start a snake or ladder.

## Tests

Sample cases match the public examples. Judge cases were generated for this repository from a reference solution and are not LeetCode's private judge data. JSON output must be compact and use the canonical order shown in the expected-output files.
