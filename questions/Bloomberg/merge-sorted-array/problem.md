# Merge Sorted Array

- **LeetCode:** [88. Merge Sorted Array](https://leetcode.com/problems/merge-sorted-array)
- **Difficulty:** Easy
- **Topics:** Array, Two Pointers, Sorting

## Problem

Two non-decreasing integer arrays are given. The first array has room for both: its first m slots hold real values and its last n slots are zero placeholders. Merge the n values of the second array into the first one so the first array becomes sorted, then report the merged array.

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
