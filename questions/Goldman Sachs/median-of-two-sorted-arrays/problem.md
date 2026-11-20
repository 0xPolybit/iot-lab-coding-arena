# Median of Two Sorted Arrays

- **LeetCode:** [4. Median of Two Sorted Arrays](https://leetcode.com/problems/median-of-two-sorted-arrays)
- **Difficulty:** Hard
- **Topics:** Array, Binary Search, Divide and Conquer

## Problem

Two arrays are already sorted in non-decreasing order. Consider every value from both arrays as one combined multiset and find its median. To keep the output an integer, report twice the median: with an odd count that is two times the middle element, and with an even count it is the sum of the two middle elements. At least one number is present across the two arrays.

This repository uses a JSON stdin/stdout adapter so the original function or data-structure task can run in the desktop arena. This short prompt excerpt is linked above; consult the original page for diagrams and additional notes.

## Input

One JSON array containing the function arguments in the listed order. Arrays, matrices, strings, numbers, and null values use JSON syntax.

Function arguments:

- `nums1`: integer[]
- `nums2`: integer[]

Return type: integer.

## Output

Print the function result as one compact JSON value. For in-place questions, print the resulting mutated value.

## Constraints

- 0 <= nums1.length <= 1000
- 0 <= nums2.length <= 1000
- 1 <= nums1.length + nums2.length <= 2000
- -10^6 <= nums1[i], nums2[i] <= 10^6
- nums1 and nums2 are each sorted in non-decreasing order

## Tests

Sample cases match the public examples. Judge cases were generated for this repository from a reference solution and are not LeetCode's private judge data. JSON output must be compact and use the canonical order shown in the expected-output files.
