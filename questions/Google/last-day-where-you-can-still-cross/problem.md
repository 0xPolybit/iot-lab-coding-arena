# Last Day Where You Can Still Cross

- **LeetCode:** [1970. Last Day Where You Can Still Cross](https://leetcode.com/problems/last-day-where-you-can-still-cross)
- **Difficulty:** Hard
- **Topics:** Array, Binary Search, Depth-First Search, Breadth-First Search, Union-Find, Matrix

## Problem

There is a 1-based binary matrix where 0 represents land and 1 represents water.

This repository uses a JSON stdin/stdout adapter so the original function or data-structure task can run in the desktop arena. This short prompt excerpt is linked above; consult the original page for diagrams and additional notes.

## Input

One JSON array containing the function arguments in the listed order. Arrays, matrices, strings, numbers, and null values use JSON syntax.

Function arguments:

- `row`: integer
- `col`: integer
- `cells`: integer[][]

Return type: integer.

## Output

Print the function result as one compact JSON value. For in-place questions, print the resulting mutated value.

## Constraints

- 2 <= row, col <= 2 * 10^4
- 4 <= row * col <= 2 * 10^4
- cells.length == row * col
- 1 <= ri <= row
- 1 <= ci <= col
- All the values of cells are unique.

## Tests

Sample inputs are adapted from the public examples. Remaining public examples are included as local judge fixtures; no private LeetCode judge data is copied. JSON output must be compact and use the canonical order shown in the expected-output files.
