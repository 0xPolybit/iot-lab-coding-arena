# Merge Sorted Array

- **LeetCode:** [88. Merge Sorted Array](https://leetcode.com/problems/merge-sorted-array)
- **Difficulty:** Easy
- **Topics:** Array, Two Pointers, Sorting

## Problem

Merge the first m values of nums1 and all n values of nums2 into one nondecreasing sequence. Return the complete merged array, including no unused padding.

This repository uses a JSON stdin/stdout adapter so the original function or data-structure task can run in the desktop arena. This short prompt excerpt is linked above; consult the original page for diagrams and additional notes.

## Input

One JSON array containing the function arguments in the listed order. Arrays, matrices, strings, numbers, and null values use JSON syntax.

Function arguments:

- `nums1`: integer[]
- `m`: integer
- `nums2`: integer[]
- `n`: integer

Return type: integer[].

## Output

Print the function result as one compact JSON value. For in-place questions, print the resulting mutated value.

## Constraints

- nums1 has length m + n and nums2 has length n.
- m and n are each between 0 and 200, and 1 <= m + n <= 200.
- The first m entries of nums1 and all entries of nums2 are sorted in nondecreasing order.
- Values in both arrays are between -10^9 and 10^9; the last n entries of nums1 are available padding.

## Tests

Sample cases match the public examples. Judge cases were generated for this repository from a reference solution and are not LeetCode's private judge data. JSON output must be compact and use the canonical order shown in the expected-output files.
