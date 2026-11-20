# Subarray Sum Equals K

- **LeetCode:** [560. Subarray Sum Equals K](https://leetcode.com/problems/subarray-sum-equals-k)
- **Difficulty:** Medium
- **Topics:** Array, Hash Table, Prefix Sum

## Problem

Count the contiguous, nonempty ranges whose values add up to k. Negative values may appear, so ranges cannot be counted by positive-only sliding windows.

This repository uses a JSON stdin/stdout adapter so the original function or data-structure task can run in the desktop arena. This short prompt excerpt is linked above; consult the original page for diagrams and additional notes.

## Input

One JSON array containing the function arguments in the listed order. Arrays, matrices, strings, numbers, and null values use JSON syntax.

Function arguments:

- `nums`: integer[]
- `k`: integer

Return type: integer.

## Output

Print the function result as one compact JSON value. For in-place questions, print the resulting mutated value.

## Constraints

- The array length is from 1 through 2 * 10^4.
- Each value is between -1000 and 1000.
- k is between -10^7 and 10^7.

## Tests

Sample cases match the public examples. Judge cases were generated for this repository from a reference solution and are not LeetCode's private judge data. JSON output must be compact and use the canonical order shown in the expected-output files.
