# Find Peak Element

- **LeetCode:** [162. Find Peak Element](https://leetcode.com/problems/find-peak-element)
- **Difficulty:** Medium
- **Topics:** Array, Binary Search

## Problem

A peak is an element greater than each in-array neighbor; positions outside the array count as negative infinity. Return a peak index. To choose consistently when there are several, use binary search with the lower midpoint: move right when nums[mid] < nums[mid + 1], otherwise move the upper bound to mid.

This repository uses a JSON stdin/stdout adapter so the original function or data-structure task can run in the desktop arena. This short prompt excerpt is linked above; consult the original page for diagrams and additional notes.

## Input

One JSON array containing the function arguments in the listed order. Arrays, matrices, strings, numbers, and null values use JSON syntax.

Function arguments:

- `nums`: integer[]

Return type: integer.

## Output

Print the function result as one compact JSON value. For in-place questions, print the resulting mutated value.

## Constraints

- 1 <= nums.length <= 1000
- -2^31 <= nums[i] <= 2^31 - 1
- Adjacent values are never equal.

## Tests

Sample cases match the public examples. Judge cases were generated for this repository from a reference solution and are not LeetCode's private judge data. JSON output must be compact and use the canonical order shown in the expected-output files.
