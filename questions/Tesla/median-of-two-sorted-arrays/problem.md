# Median of Two Sorted Arrays

- **LeetCode:** [4. Median of Two Sorted Arrays](https://leetcode.com/problems/median-of-two-sorted-arrays)
- **Difficulty:** Hard
- **Topics:** Array, Binary Search, Divide and Conquer

## Problem

Two sorted integer arrays are given. Return the median of their combined values, formatted as a string with exactly five digits after the decimal point.

This repository uses a JSON stdin/stdout adapter so the original function or data-structure task can run in the desktop arena. This short prompt excerpt is linked above; consult the original page for diagrams and additional notes.

## Input

One JSON array containing the function arguments in the listed order. Arrays, matrices, strings, numbers, and null values use JSON syntax.

Function arguments:

- `nums1`: integer[]
- `nums2`: integer[]

Return type: string.

## Output

Print the function result as one compact JSON value. For in-place questions, print the resulting mutated value.

Print the median as a JSON string with exactly five digits after the decimal point, for example "2.50000". The exact median always ends in .00000 or .50000.

## Constraints

- `m == nums1.length`, `n == nums2.length`
- `0 <= m <= 1000`, `0 <= n <= 1000`
- `1 <= m + n <= 2000`
- `-10^6 <= nums1[i], nums2[j] <= 10^6`
- Both arrays are sorted in non-decreasing order.

## Tests

Sample cases match the public examples. Judge cases were generated for this repository from a reference solution and are not LeetCode's private judge data. JSON output must be compact and use the canonical order shown in the expected-output files.
