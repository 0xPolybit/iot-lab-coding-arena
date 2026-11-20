# Maximum Number of Events That Can Be Attended

- **LeetCode:** [1353. Maximum Number of Events That Can Be Attended](https://leetcode.com/problems/maximum-number-of-events-that-can-be-attended)
- **Difficulty:** Medium
- **Topics:** Array, Greedy, Sorting, Heap (Priority Queue)

## Problem

Each event can be attended on at most one day chosen from its inclusive [start, end] range. At most one event can be attended per day. Return the largest number of events that can be attended.

This repository uses a JSON stdin/stdout adapter so the original function or data-structure task can run in the desktop arena. This short prompt excerpt is linked above; consult the original page for diagrams and additional notes.

## Input

One JSON array containing the function arguments in the listed order. Arrays, matrices, strings, numbers, and null values use JSON syntax.

Function arguments:

- `events`: integer[][]

Return type: integer.

## Output

Print the function result as one compact JSON value. For in-place questions, print the resulting mutated value.

## Constraints

- 1 <= events.length <= 10^5
- events[i].length == 2
- 1 <= startDay <= endDay <= 10^5

## Tests

Sample cases match the public examples. Judge cases were generated for this repository from a reference solution and are not LeetCode's private judge data. JSON output must be compact and use the canonical order shown in the expected-output files.
