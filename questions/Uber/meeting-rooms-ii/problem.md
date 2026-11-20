# Meeting Rooms II

- **LeetCode:** [253. Meeting Rooms II](https://leetcode.com/problems/meeting-rooms-ii)
- **Difficulty:** Medium
- **Topics:** Array, Two Pointers, Greedy, Sorting, Heap (Priority Queue), Prefix Sum

## Problem

Each interval [start, end] is a meeting that needs its own room for the half-open time range. Return the minimum number of rooms required to host every meeting. Sorting all start and end times and sweeping them in order counts the peak number of simultaneous meetings; a meeting ending exactly when another starts frees its room.

This repository uses a JSON stdin/stdout adapter so the original function or data-structure task can run in the desktop arena. This short prompt excerpt is linked above; consult the original page for diagrams and additional notes.

## Input

One JSON array containing the function arguments in the listed order. Arrays, matrices, strings, numbers, and null values use JSON syntax.

Function arguments:

- `intervals`: integer[][]

Return type: integer.

## Output

Print the function result as one compact JSON value. For in-place questions, print the resulting mutated value.

## Constraints

- `1 <= intervals.length <= 10^4`
- `intervals[i].length == 2`
- `0 <= start_i < end_i <= 10^6`

## Tests

Sample cases match the public examples. Judge cases were generated for this repository from a reference solution and are not LeetCode's private judge data. JSON output must be compact and use the canonical order shown in the expected-output files.
