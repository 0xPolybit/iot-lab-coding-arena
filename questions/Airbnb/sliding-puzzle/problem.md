# Sliding Puzzle

- **LeetCode:** [773. Sliding Puzzle](https://leetcode.com/problems/sliding-puzzle)
- **Difficulty:** Hard
- **Topics:** Array, Dynamic Programming, Backtracking, Breadth-First Search, Memoization, Matrix, Heuristic Search, Bidirectional Search, A* Search

## Problem

A board with two rows and three columns holds the tiles 1 to 5 plus one empty square, written as 0. A move slides a tile that is orthogonally adjacent to the empty square into it. Starting from the given arrangement, return the smallest number of moves that puts the board into the solved state, where the tiles read 1 2 3 on the first row and 4 5 0 on the second, or -1 when it is impossible.

This repository uses a JSON stdin/stdout adapter so the original function or data-structure task can run in the desktop arena. This short prompt excerpt is linked above; consult the original page for diagrams and additional notes.

## Input

One JSON array containing the function arguments in the listed order. Arrays, matrices, strings, numbers, and null values use JSON syntax.

Function arguments:

- `board`: integer[][]

Return type: integer.

## Output

Print the function result as one compact JSON value. For in-place questions, print the resulting mutated value.

## Constraints

- board.length == 2
- board[i].length == 3
- board[i][j] is a permutation of the six values 0 to 5

## Tests

Sample cases match the public examples. Judge cases were generated for this repository from a reference solution and are not LeetCode's private judge data. JSON output must be compact and use the canonical order shown in the expected-output files.
