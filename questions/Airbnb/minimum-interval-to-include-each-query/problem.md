# Minimum Interval to Include Each Query

- **LeetCode:** [1851. Minimum Interval to Include Each Query](https://leetcode.com/problems/minimum-interval-to-include-each-query)
- **Difficulty:** Hard
- **Topics:** Array, Binary Search, Sweep Line, Sorting, Heap (Priority Queue)
- **Method:** `minInterval`

## Problem

Each interval [left, right] covers every integer from left through right, and its size is right - left + 1. For each query value, find the size of the smallest interval that covers it. If no interval covers the value, the answer is -1. Return the answers in the same order as queries.

This repository uses a JSON stdin/stdout adapter so the original function or data-structure task can run in the desktop arena. This short prompt excerpt is linked above; consult the original page for diagrams and additional notes.

## Input

One JSON array containing the function arguments in the listed order. Arrays, matrices, strings, numbers, and null values use JSON syntax.

Function arguments:

- `intervals`: integer[][]
- `queries`: integer[]

Return type: integer[].

## Output

Print the function result as one compact JSON value. For in-place questions, print the resulting mutated value.

## Constraints

- 1 <= intervals.length <= 10^5
- 1 <= queries.length <= 10^5
- intervals[i].length == 2
- 1 <= intervals[i][0] <= intervals[i][1] <= 10^7
- 1 <= queries[j] <= 10^7

## Tests

Sample cases match the public examples. Judge cases were generated for this repository from a reference solution and are not LeetCode's private judge data. JSON output must be compact and use the canonical order shown in the expected-output files.
