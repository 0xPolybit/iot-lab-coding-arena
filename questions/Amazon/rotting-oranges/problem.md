# Rotting Oranges

- **LeetCode:** [1036. Rotting Oranges](https://leetcode.com/problems/rotting-oranges)
- **Difficulty:** Medium
- **Topics:** Array, Breadth-First Search, Matrix

## Problem

Each minute, fresh oranges next to a rotten orange in one of the four cardinal directions also rot. Return the minutes needed to rot all fresh oranges, or -1 if some can never rot.

This repository uses a JSON stdin/stdout adapter so the original function or data-structure task can run in the desktop arena. This short prompt excerpt is linked above; consult the original page for diagrams and additional notes.

## Input

One JSON array containing the function arguments in the listed order. Arrays, matrices, strings, numbers, and null values use JSON syntax.

Function arguments:

- `grid`: integer[][]

Return type: integer

## Output

Print the function result as one compact JSON value. For in-place questions, print the resulting mutated value.

## Constraints

- The grid has 1 to 10 rows and 1 to 10 columns.
- All rows have the same length.
- Cells contain only 0 (empty), 1 (fresh), or 2 (rotten).

## Tests

Sample cases match the public examples. Judge cases were generated for this repository from a reference solution and are not LeetCode's private judge data. JSON output must be compact and use the canonical order shown in the expected-output files.
