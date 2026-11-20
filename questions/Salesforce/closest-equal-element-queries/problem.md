# Closest Equal Element Queries

- **LeetCode:** [3488. Closest Equal Element Queries](https://leetcode.com/problems/closest-equal-element-queries)
- **Difficulty:** Medium
- **Topics:** Array, Hash Table, Binary Search

## Problem

Treat nums as a circular array. For each queried index, find the shortest circular distance to a different index holding the same value, or return -1 if no such index exists.

This repository uses a JSON stdin/stdout adapter so the original function or data-structure task can run in the desktop arena. This short prompt excerpt is linked above; consult the original page for diagrams and additional notes.

## Input

One JSON array containing the function arguments in the listed order. Arrays, matrices, strings, numbers, and null values use JSON syntax.

Function arguments:

- `nums`: integer[]
- `queries`: integer[]

Return type: integer[].

## Output

Print the function result as one compact JSON value.

## Constraints

- 1 <= queries.length <= nums.length <= 10^5
- 1 <= nums[i] <= 10^6
- 0 <= queries[i] < nums.length

## Tests

Sample cases match the public examples. Judge cases were generated for this repository from a reference solution and are not LeetCode's private judge data. JSON output must be compact and use the canonical order shown in the expected-output files.
