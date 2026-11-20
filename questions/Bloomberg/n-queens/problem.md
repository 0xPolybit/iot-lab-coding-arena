# N-Queens

- **LeetCode:** [51. N-Queens](https://leetcode.com/problems/n-queens)
- **Difficulty:** Hard
- **Topics:** Array, Backtracking, Algorithm X

## Problem

Place n queens on an n by n board so that no two share a row, a column or a diagonal. Return every distinct placement, writing the board row by row with 'Q' for a queen and '.' for an empty square. Solutions that are mirror images or rotations of each other count separately.

This repository uses a JSON stdin/stdout adapter so the original function or data-structure task can run in the desktop arena. This short prompt excerpt is linked above; consult the original page for diagrams and additional notes.

## Input

One JSON array containing the function arguments in the listed order. Arrays, matrices, strings, numbers, and null values use JSON syntax.

Function arguments:

- `n`: integer

Return type: string[][].

## Output

Print the function result as one compact JSON value. For in-place questions, print the resulting mutated value.

Placements are ordered by the column index of the queen in row 0, then row 1, and so on, ascending, so the output order is unique.

## Constraints

- `1 <= n <= 9`
- Each board uses `'Q'` and `'.'` only and has exactly `n` queens.

## Tests

Sample cases match the public examples. Judge cases were generated for this repository from a reference solution and are not LeetCode's private judge data. JSON output must be compact and use the canonical order shown in the expected-output files.
