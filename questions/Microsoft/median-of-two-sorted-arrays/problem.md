# Median of Two Sorted Arrays

- **LeetCode:** [4. Median of Two Sorted Arrays](https://leetcode.com/problems/median-of-two-sorted-arrays)
- **Difficulty:** Hard
- **Topics:** Array, Binary Search, Divide and Conquer

## Problem

Combine the two nondecreasing arrays conceptually and find their median. Encode the answer as a JSON string: an integer without a decimal when whole, or with one decimal digit for a half value. The median is serialized as a JSON string: an integer form for whole values and one decimal digit for a half value.

This repository uses a JSON stdin/stdout adapter so the original function or data-structure task can run in the desktop arena. This short prompt excerpt is linked above; consult the original page for diagrams and additional notes.

## Input

One JSON array containing the function arguments in the listed order. Arrays, matrices, strings, numbers, and null values use JSON syntax.

Function arguments:

- `nums1`: integer[]
- `nums2`: integer[]

Return type: double.

## Output

Print the function result as one compact JSON value. For in-place questions, print the resulting mutated value.

## Constraints

- Each input array has between 0 and 1000 elements, and their combined length is from 1 through 2000.
- Values in both arrays are between -10^6 and 10^6.
- Both input arrays are sorted in nondecreasing order.

## Tests

Sample cases match the public examples. Judge cases were generated for this repository from a reference solution and are not LeetCode's private judge data. JSON output must be compact and use the canonical order shown in the expected-output files.
