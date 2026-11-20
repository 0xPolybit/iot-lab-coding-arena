# Maximum Sum Obtained of Any Permutation

- **LeetCode:** [1589. Maximum Sum Obtained of Any Permutation](https://leetcode.com/problems/maximum-sum-obtained-of-any-permutation)
- **Difficulty:** Medium
- **Topics:** Array, Greedy, Sorting, Prefix Sum

## Problem

You may rearrange nums into any permutation. Each request [start, end] then contributes the sum of the permutation entries in that inclusive index range. Return the largest possible total of all request sums, reduced modulo 10^9 + 7.

This repository uses a JSON stdin/stdout adapter so the original function or data-structure task can run in the desktop arena. This short prompt excerpt is linked above; consult the original page for diagrams and additional notes.

## Input

One JSON array containing the function arguments in the listed order. Arrays, matrices, strings, numbers, and null values use JSON syntax.

Function arguments:

- `nums`: integer[]
- `requests`: integer[][]

Return type: integer.

## Output

Print the function result as one compact JSON value. For in-place questions, print the resulting mutated value.

## Constraints

- 1 <= nums.length <= 10^5
- 0 <= nums[i] <= 10^5
- 1 <= requests.length <= 10^5
- 0 <= start <= end < nums.length

## Tests

Sample cases match the public examples. Judge cases were generated for this repository from a reference solution and are not LeetCode's private judge data. JSON output must be compact and use the canonical order shown in the expected-output files.
