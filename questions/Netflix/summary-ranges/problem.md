# Summary Ranges

- **LeetCode:** [228. Summary Ranges](https://leetcode.com/problems/summary-ranges)
- **Difficulty:** Easy
- **Topics:** Array

## Problem

The input is a sorted array of distinct integers. Group consecutive values into the smallest set of ranges that covers exactly the input values, and return each range as a string in ascending order.

This repository uses a JSON stdin/stdout adapter so the original function or data-structure task can run in the desktop arena. This short prompt excerpt is linked above; consult the original page for diagrams and additional notes.

## Input

One JSON array containing the function arguments in the listed order. Arrays, matrices, strings, numbers, and null values use JSON syntax.

Function arguments:

- `nums`: integer[]

Return type: string[].

## Output

Print the function result as one compact JSON value. For in-place questions, print the resulting mutated value.

## Constraints

- 0 <= nums.length <= 20
- -2^31 <= nums[i] <= 2^31 - 1
- All values are distinct.
- nums is sorted in ascending order.

## Tests

Sample cases match the public examples. Judge cases were generated for this repository from a reference solution and are not LeetCode's private judge data. JSON output must be compact and use the canonical order shown in the expected-output files.
