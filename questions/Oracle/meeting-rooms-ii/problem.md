# Meeting Rooms II

- **LeetCode:** [253. Meeting Rooms II](https://leetcode.com/problems/meeting-rooms-ii)
- **Difficulty:** Medium
- **Topics:** Array, Two Pointers, Greedy, Sorting, Heap (Priority Queue), Prefix Sum

## Problem

Given meeting intervals, find the smallest number of conference rooms needed so that no two overlapping meetings share a room. A meeting that ends at time t frees its room for a meeting that starts at t.

This repository uses a JSON stdin/stdout adapter so the original function or data-structure task can run in the desktop arena. This short prompt excerpt is linked above; consult the original page for diagrams and additional notes.

## Input

One JSON array containing the function arguments in the listed order. Arrays, matrices, strings, numbers, and null values use JSON syntax.

Function arguments:

- `intervals`: integer[][]

Return type: integer.

## Output

Print the function result as one compact JSON value. For in-place questions, print the resulting mutated value.

## Constraints

- 1 <= intervals.length <= 10000
- intervals[i].length == 2
- 0 <= start_i < end_i <= 10^6
- An interval ending at t conflicts with another only when that interval starts before t.

## Tests

Sample cases match the public examples. Judge cases were generated for this repository from a reference solution and are not LeetCode's private judge data. JSON output must be compact and use the canonical order shown in the expected-output files.
