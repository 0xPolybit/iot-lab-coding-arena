# Minimum Area Rectangle

- **LeetCode:** [939. Minimum Area Rectangle](https://leetcode.com/problems/minimum-area-rectangle)
- **Difficulty:** Medium
- **Topics:** Array, Hash Table, Math, Geometry, Sorting

## Problem

Given distinct points in the plane, find the smallest area of an axis-aligned rectangle whose four corners are all among the points. Return zero when no such rectangle exists.

This repository uses a JSON stdin/stdout adapter so the original function or data-structure task can run in the desktop arena. This short prompt excerpt is linked above; consult the original page for diagrams and additional notes.

## Input

One JSON array containing the function arguments in the listed order. Arrays, matrices, strings, numbers, and null values use JSON syntax.

Function arguments:

- `points`: integer[][]

Return type: integer.

## Output

Print the function result as one compact JSON value. For in-place questions, print the resulting mutated value.

## Constraints

- 1 <= points.length <= 500
- points[i].length == 2
- 0 <= xi, yi <= 4 * 10^4
- All points are unique.

## Tests

Sample cases match the public examples. Judge cases were generated for this repository from a reference solution and are not LeetCode's private judge data. JSON output must be compact and use the canonical order shown in the expected-output files.
