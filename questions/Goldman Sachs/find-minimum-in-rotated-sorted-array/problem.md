# Find Minimum in Rotated Sorted Array

- **LeetCode:** [153. Find Minimum in Rotated Sorted Array](https://leetcode.com/problems/find-minimum-in-rotated-sorted-array)
- **Difficulty:** Medium
- **Topics:** Array, Binary Search

## Problem

An array of distinct integers was sorted increasingly and then rotated between 0 and n-1 times. Return the smallest element. The rotation means the array holds two increasing runs, and the minimum is the element where the order drops.

This repository uses a JSON stdin/stdout adapter so the original function or data-structure task can run in the desktop arena. This short prompt excerpt is linked above; consult the original page for diagrams and additional notes.

## Input

One JSON array containing the function arguments in the listed order. Arrays, matrices, strings, numbers, and null values use JSON syntax.

Function arguments:

- `nums`: integer[]

Return type: integer.

## Output

Print the function result as one compact JSON value. For in-place questions, print the resulting mutated value.

## Constraints

- 1 <= nums.length <= 5000
- -5000 <= nums[i] <= 5000
- all values in nums are distinct
- nums is a sorted array rotated some number of times

## Tests

Sample cases match the public examples. Judge cases were generated for this repository from a reference solution and are not LeetCode's private judge data. JSON output must be compact and use the canonical order shown in the expected-output files.
