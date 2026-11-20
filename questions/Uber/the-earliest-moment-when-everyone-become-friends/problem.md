# The Earliest Moment When Everyone Become Friends

- **LeetCode:** [1101. The Earliest Moment When Everyone Become Friends](https://leetcode.com/problems/the-earliest-moment-when-everyone-become-friends)
- **Difficulty:** Medium
- **Topics:** Array, Union-Find, Sorting

## Problem

There are n people numbered from 0 and a log of friendship events [timestamp, a, b]. Friendship is symmetric and transitive, so acquaintance spreads through connected groups. Return the earliest timestamp at which every person is acquainted with every other, or -1 if that never happens. Processing the events in timestamp order with a union-find structure tracks when one component remains.

This repository uses a JSON stdin/stdout adapter so the original function or data-structure task can run in the desktop arena. This short prompt excerpt is linked above; consult the original page for diagrams and additional notes.

## Input

One JSON array containing the function arguments in the listed order. Arrays, matrices, strings, numbers, and null values use JSON syntax.

Function arguments:

- `logs`: integer[][]
- `n`: integer

Return type: integer.

## Output

Print the function result as one compact JSON value. For in-place questions, print the resulting mutated value.

## Constraints

- `2 <= n <= 100`
- `1 <= logs.length <= 10^4`
- `logs[i].length == 3`
- `0 <= timestamp <= 10^9`
- `0 <= a, b <= n - 1` and `a != b`
- All timestamps in `logs` are different.
- `logs` are not necessarily sorted.

## Tests

Sample cases match the public examples. Judge cases were generated for this repository from a reference solution and are not LeetCode's private judge data. JSON output must be compact and use the canonical order shown in the expected-output files.
