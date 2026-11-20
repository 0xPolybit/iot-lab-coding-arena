# Meeting Rooms II

- **LeetCode:** [253. Meeting Rooms II](https://leetcode.com/problems/meeting-rooms-ii)
- **Difficulty:** Medium
- **Topics:** Array, Two Pointers, Greedy, Sorting, Heap (Priority Queue), Prefix Sum

## Problem

Each interval describes the start and end time of one meeting. Return the fewest rooms that allow all meetings to take place without overlap; a room can be reused when one meeting ends exactly as another begins.

This repository uses a JSON stdin/stdout adapter so the original function or data-structure task can run in the desktop arena. This short prompt excerpt is linked above; consult the original page for diagrams and additional notes.

## Input

One JSON array containing the function arguments in the listed order. Arrays, matrices, strings, numbers, and null values use JSON syntax.

Function arguments:

- `intervals`: integer[][]

Return type: integer.

## Output

Print the function result as one compact JSON value. For in-place questions, print the resulting mutated value.

## Constraints

- 1 <= intervals.length <= 10^4
- Each interval contains exactly two integers.
- 0 <= start < end <= 10^6

## Tests

Sample cases match the public examples. Judge cases were generated for this repository from a reference solution and are not LeetCode's private judge data. JSON output must be compact and use the canonical order shown in the expected-output files.
