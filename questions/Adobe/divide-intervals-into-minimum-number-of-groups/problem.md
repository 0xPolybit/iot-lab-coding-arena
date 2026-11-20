# Divide Intervals Into Minimum Number of Groups

- **LeetCode:** [2406. Divide Intervals Into Minimum Number of Groups](https://leetcode.com/problems/divide-intervals-into-minimum-number-of-groups)
- **Difficulty:** Medium
- **Topics:** Array, Two Pointers, Greedy, Sorting, Heap (Priority Queue), Prefix Sum

## Problem

Split the given closed intervals into the fewest groups so that no two intervals in the same group intersect. Intervals that share an endpoint intersect.

This repository uses a JSON stdin/stdout adapter so the original function or data-structure task can run in the desktop arena. This short prompt excerpt is linked above; consult the original page for diagrams and additional notes.

## Input

One JSON array containing the function arguments in the listed order. Arrays, matrices, strings, numbers, and null values use JSON syntax.

Function arguments:

- `intervals`: integer[][]

Return type: integer.

## Output

Print the function result as one compact JSON value. For in-place questions, print the resulting mutated value.

## Constraints

- 1 <= intervals.length <= 10^5
- intervals[i].length == 2
- 1 <= lefti <= righti <= 10^6

## Tests

Sample cases match the public examples. Judge cases were generated for this repository from a reference solution and are not LeetCode's private judge data. JSON output must be compact and use the canonical order shown in the expected-output files.
