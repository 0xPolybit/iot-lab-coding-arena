# Merge Intervals

- **LeetCode:** [56. Merge Intervals](https://leetcode.com/problems/merge-intervals)
- **Difficulty:** Medium
- **Topics:** Array, Sorting, Quicksort

## Problem

Merge all overlapping or touching closed intervals and return the resulting disjoint intervals sorted by their starting point. Two intervals belong together whenever they share at least one point.

This repository uses a JSON stdin/stdout adapter so the original function or data-structure task can run in the desktop arena. This short prompt excerpt is linked above; consult the original page for diagrams and additional notes.

## Input

One JSON array containing the function arguments in the listed order. Arrays, matrices, strings, numbers, and null values use JSON syntax.

Function arguments:

- `intervals`: integer[][]

Return type: integer[][].

## Output

Print the function result as one compact JSON value. For in-place questions, print the resulting mutated value.

## Constraints

- The number of intervals is between 1 and 10^4.
- Each interval has exactly two values, a start and an end with start <= end.
- Both endpoints are between 0 and 10^4.

## Tests

Sample cases match the public examples. Judge cases were generated for this repository from a reference solution and are not LeetCode's private judge data. JSON output must be compact and use the canonical order shown in the expected-output files.
