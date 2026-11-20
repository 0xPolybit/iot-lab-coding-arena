# Merge Intervals

- **LeetCode:** [56. Merge Intervals](https://leetcode.com/problems/merge-intervals)
- **Difficulty:** Medium
- **Topics:** Array, Sorting, Quicksort

## Problem

Merge all overlapping or touching closed intervals and return the resulting disjoint intervals. Intervals that share a single endpoint count as overlapping. Return the merged intervals sorted by their start value.

This repository uses a JSON stdin/stdout adapter so the original function or data-structure task can run in the desktop arena. This short prompt excerpt is linked above; consult the original page for diagrams and additional notes.

## Input

One JSON array containing the function arguments in the listed order. Arrays, matrices, strings, numbers, and null values use JSON syntax.

Function arguments:

- `intervals`: integer[][]

Return type: integer[][].

## Output

Print the function result as one compact JSON value. For in-place questions, print the resulting mutated value.

## Constraints

- 1 <= intervals.length <= 10^4
- intervals[i].length == 2
- 0 <= starti <= endi <= 10^4

## Tests

Sample cases match the public examples. Judge cases were generated for this repository from a reference solution and are not LeetCode's private judge data. JSON output must be compact and use the canonical order shown in the expected-output files.
