# Search in Rotated Sorted Array

- **LeetCode:** [33. Search in Rotated Sorted Array](https://leetcode.com/problems/search-in-rotated-sorted-array)
- **Difficulty:** Medium
- **Topics:** Array, Binary Search

## Problem

An array of distinct integers was sorted in increasing order and then rotated by an unknown number of positions, so it consists of two increasing runs with one drop. Given such an array and a target, return the index where the target appears, or -1 if it is absent. The search should run in logarithmic time.

This repository uses a JSON stdin/stdout adapter so the original function or data-structure task can run in the desktop arena. This short prompt excerpt is linked above; consult the original page for diagrams and additional notes.

## Input

One JSON array containing the function arguments in the listed order. Arrays, matrices, strings, numbers, and null values use JSON syntax.

Function arguments:

- `nums`: integer[]
- `target`: integer

Return type: integer.

## Output

Print the function result as one compact JSON value. For in-place questions, print the resulting mutated value.

## Constraints

- 1 <= nums.length <= 5000
- -10^4 <= nums[i], target <= 10^4
- all values in nums are distinct
- nums is a sorted array rotated at some pivot

## Tests

Sample cases match the public examples. Judge cases were generated for this repository from a reference solution and are not LeetCode's private judge data. JSON output must be compact and use the canonical order shown in the expected-output files.
