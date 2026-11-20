# Merge Sorted Array

- **LeetCode:** [88. Merge Sorted Array](https://leetcode.com/problems/merge-sorted-array)
- **Difficulty:** Easy
- **Topics:** Array, Two Pointers, Sorting

## Problem

The first sorted array has capacity for its m existing values and all n values from the second sorted array. Merge the values into that capacity in nondecreasing order and return the resulting array.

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

- The first array length equals m + n, and the second array length equals n.
- m and n are nonnegative, and 1 <= m + n <= 200.
- All supplied array values are between -10^9 and 10^9, inclusive.

## Tests

Sample cases match the public examples. Judge cases were generated for this repository from a reference solution and are not LeetCode's private judge data. JSON output must be compact and use the canonical order shown in the expected-output files.
