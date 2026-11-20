# Next Greater Element I

- **LeetCode:** [496. Next Greater Element I](https://leetcode.com/problems/next-greater-element-i)
- **Difficulty:** Easy
- **Topics:** Array, Hash Table, Stack, Monotonic Stack

## Problem

You are given two arrays with distinct values, where nums1 is a subset of nums2. For each value in nums1, locate it in nums2 and find the first value to its right that is strictly larger. Return -1 for values that have no greater value to their right.

This repository uses a JSON stdin/stdout adapter so the original function or data-structure task can run in the desktop arena. This short prompt excerpt is linked above; consult the original page for diagrams and additional notes.

## Input

One JSON array containing the function arguments in the listed order. Arrays, matrices, strings, numbers, and null values use JSON syntax.

Function arguments:

- `nums1`: integer[]
- `nums2`: integer[]

Return type: integer[].

## Output

Print the function result as one compact JSON value. For in-place questions, print the resulting mutated value.

## Constraints

- 1 <= nums1.length <= nums2.length <= 1000
- 0 <= nums1[i], nums2[i] <= 10^4
- All integers in nums1 are distinct, and all integers in nums2 are distinct
- All the integers of nums1 also appear in nums2

## Tests

Sample cases match the public examples. Judge cases were generated for this repository from a reference solution and are not LeetCode's private judge data. JSON output must be compact and use the canonical order shown in the expected-output files.
