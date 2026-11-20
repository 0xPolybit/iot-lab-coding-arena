# Find the Width of Columns of a Grid

- **LeetCode:** [2639. Find the Width of Columns of a Grid](https://leetcode.com/problems/find-the-width-of-columns-of-a-grid)
- **Difficulty:** Easy
- **Topics:** Array, Matrix

## Problem

Given an m x n integer matrix, the width of a column is the largest number of characters needed to write any integer in that column. A negative value also uses one character for its minus sign. Return an array holding the width of every column from left to right.

This repository uses a JSON stdin/stdout adapter so the original function or data-structure task can run in the desktop arena. This short prompt excerpt is linked above; consult the original page for diagrams and additional notes.

## Input

One JSON array containing the function arguments in the listed order. Arrays, matrices, strings, numbers, and null values use JSON syntax.

Function arguments:

- `grid`: integer[][]

Return type: integer[].

## Output

Print the function result as one compact JSON value. For in-place questions, print the resulting mutated value.

## Constraints

- m == grid.length
- n == grid[i].length
- 1 <= m, n <= 100
- -10^9 <= grid[r][c] <= 10^9

## Tests

Sample cases match the public examples. Judge cases were generated for this repository from a reference solution and are not LeetCode's private judge data. JSON output must be compact and use the canonical order shown in the expected-output files.
