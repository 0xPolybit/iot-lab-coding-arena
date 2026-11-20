# Median of Two Sorted Arrays

- **LeetCode:** [4. Median of Two Sorted Arrays](https://leetcode.com/problems/median-of-two-sorted-arrays)
- **Difficulty:** Hard
- **Topics:** Array, Binary Search, Divide and Conquer

## Problem

Given two individually sorted integer arrays, return the median of all their values. To keep the JSON adapter exact, return it as a string with no unnecessary trailing zeroes, such as "2" or "2.5".

This repository uses a JSON stdin/stdout adapter so the original function or data-structure task can run in the desktop arena. This short prompt excerpt is linked above; consult the original page for diagrams and additional notes.

## Input

One JSON array containing the function arguments in the listed order. Arrays, matrices, strings, numbers, and null values use JSON syntax.

Function arguments:

- `nums1`: integer[]
- `nums2`: integer[]

Return type: string.

## Output

Print the function result as one compact JSON value. For in-place questions, print the resulting mutated value.

## Constraints

- 0 <= nums1.length <= 1000
- 0 <= nums2.length <= 1000
- 1 <= nums1.length + nums2.length <= 2000
- -10^6 <= nums1[i], nums2[i] <= 10^6
- nums1 and nums2 are sorted in non-decreasing order.

## Tests

Sample cases match the public examples. Judge cases were generated for this repository from a reference solution and are not LeetCode's private judge data. JSON output must be compact and use the canonical order shown in the expected-output files.
