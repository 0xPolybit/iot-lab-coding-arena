# Two Sum

- **LeetCode:** [1. Two Sum](https://leetcode.com/problems/two-sum)
- **Difficulty:** Easy
- **Topics:** Array, Hash Table

## Problem

You are given an array of integers and a target value. Find the two positions in the array whose values add up to the target and return them in ascending order. Each element may be used at most once, and exactly one pair of positions satisfies the requirement.

This repository uses a JSON stdin/stdout adapter so the original function or data-structure task can run in the desktop arena. This short prompt excerpt is linked above; consult the original page for diagrams and additional notes.

## Input

One JSON array containing the function arguments in the listed order. Arrays, matrices, strings, numbers, and null values use JSON syntax.

Function arguments:

- `nums`: integer[]
- `target`: integer

Return type: integer[].

## Output

Print the function result as one compact JSON value. For in-place questions, print the resulting mutated value. Indices are printed in ascending order.

## Constraints

- 2 <= nums.length <= 10^4
- -10^9 <= nums[i] <= 10^9
- -10^9 <= target <= 10^9
- Exactly one valid pair of indices exists

## Tests

Sample cases match the public examples. Judge cases were generated for this repository from a reference solution and are not LeetCode's private judge data. JSON output must be compact and use the canonical order shown in the expected-output files.
