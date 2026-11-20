# Minimum Operations to Make Array Equal II

- **LeetCode:** [2541. Minimum Operations to Make Array Equal II](https://leetcode.com/problems/minimum-operations-to-make-array-equal-ii)
- **Difficulty:** Medium
- **Topics:** Array, Math, Greedy

## Problem

One operation adds k to one element of nums1 and subtracts k from a different element, so the total sum never changes. Decide the minimum number of operations needed to turn nums1 into nums2, or return -1 when it cannot be done. When k is zero no value can change.

This repository uses a JSON stdin/stdout adapter so the original function or data-structure task can run in the desktop arena. This short prompt excerpt is linked above; consult the original page for diagrams and additional notes.

## Input

One JSON array containing the function arguments in the listed order. Arrays, matrices, strings, numbers, and null values use JSON syntax.

Function arguments:

- `nums1`: integer[]
- `nums2`: integer[]
- `k`: integer

Return type: integer.

## Output

Print the function result as one compact JSON value. For in-place questions, print the resulting mutated value.

## Constraints

- 2 <= n <= 10^5
- 0 <= nums1[i], nums2[j] <= 10^9
- 0 <= k <= 10^5

## Tests

Sample cases match the public examples. Judge cases were generated for this repository from a reference solution and are not LeetCode's private judge data. JSON output must be compact and use the canonical order shown in the expected-output files.
