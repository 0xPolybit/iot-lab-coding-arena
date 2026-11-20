# Continuous Subarray Sum

- **LeetCode:** [523. Continuous Subarray Sum](https://leetcode.com/problems/continuous-subarray-sum)
- **Difficulty:** Medium
- **Topics:** Array, Hash Table, Math, Prefix Sum

## Problem

Decide whether some contiguous subarray of length at least two has a sum that is a multiple of k. Zero counts as a multiple of every positive k.

This repository uses a JSON stdin/stdout adapter so the original function or data-structure task can run in the desktop arena. This short prompt excerpt is linked above; consult the original page for diagrams and additional notes.

## Input

One JSON array containing the function arguments in the listed order. Arrays, matrices, strings, numbers, and null values use JSON syntax.

Function arguments:

- `nums`: integer[]
- `k`: integer

Return type: boolean.

## Output

Print the function result as one compact JSON value. For in-place questions, print the resulting mutated value.

## Constraints

- 1 <= nums.length <= 10^5
- 0 <= nums[i] <= 10^9
- 0 <= sum(nums) <= 2^31 - 1
- 1 <= k <= 2^31 - 1

## Tests

Sample cases match the public examples. Judge cases were generated for this repository from a reference solution and are not LeetCode's private judge data. JSON output must be compact and use the canonical order shown in the expected-output files.
