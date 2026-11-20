# Rotting Oranges

- **LeetCode:** [994. Rotting Oranges](https://leetcode.com/problems/rotting-oranges)
- **Difficulty:** Medium
- **Topics:** Array, Breadth-First Search, Matrix

## Problem

Each minute, every fresh orange that shares a side with a rotten orange becomes rotten. Return the number of minutes until no fresh orange remains, or -1 when some fresh orange can never be reached.

This repository uses a JSON stdin/stdout adapter so the original function or data-structure task can run in the desktop arena. This short prompt excerpt is linked above; consult the original page for diagrams and additional notes.

## Input

One JSON array containing the function arguments in the listed order. Arrays, matrices, strings, numbers, and null values use JSON syntax.

Function arguments:

- `grid`: integer[][]

Return type: integer.

## Output

Print the function result as one compact JSON value. For in-place questions, print the resulting mutated value.

## Constraints

- The grid has between 1 and 10 rows and between 1 and 10 columns.
- Every cell is 0 (empty), 1 (fresh orange) or 2 (rotten orange).

## Tests

Sample cases match the public examples. Judge cases were generated for this repository from a reference solution and are not LeetCode's private judge data. JSON output must be compact and use the canonical order shown in the expected-output files.
