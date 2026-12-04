# Merge Sorted Array

- **LeetCode:** [88. Merge Sorted Array](https://leetcode.com/problems/merge-sorted-array)
- **Difficulty:** Easy
- **Topics:** Array, Two Pointers, Sorting

## Problem

Merge the first m values of nums1 and all n values of nums2 in place. nums1 has room for all m + n values; do not return a value.

This repository uses a JSON stdin/stdout adapter so the original function or data-structure task can run in the desktop arena. This short prompt excerpt is linked above; consult the original page for diagrams and additional notes.

## Input

One JSON array containing the function arguments in the listed order. Arrays, matrices, strings, numbers, and null values use JSON syntax.

Function arguments:

- `nums1`: integer[]
- `m`: integer
- `nums2`: integer[]
- `n`: integer

Return type: void.

## Output

Print the function result as one compact JSON value. For in-place questions, print the resulting mutated value.

Print the whole merged array of length m + n, not just the first m slots.

## Constraints

- `nums1.length == m + n`
- `nums2.length == n`
- `0 <= m, n <= 200`
- `1 <= m + n <= 200`
- `-10^9 <= nums1[i], nums2[j] <= 10^9`
- Both arrays are sorted in non-decreasing order; the n trailing slots of `nums1` are zero.

## Tests

Sample cases match the public examples. Judge cases were generated for this repository from a reference solution and are not LeetCode's private judge data. JSON output must be compact and use the canonical order shown in the expected-output files.
