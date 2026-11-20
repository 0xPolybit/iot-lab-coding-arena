# Next Permutation

- **LeetCode:** [31. Next Permutation](https://leetcode.com/problems/next-permutation)
- **Difficulty:** Medium
- **Topics:** Array, Two Pointers

## Problem

Rearrange the array into the permutation that comes immediately after it in dictionary order. If the array is already the largest possible ordering, wrap around to the smallest ordering. The rearrangement must be done in place, and the resulting array is what you report.

This repository uses a JSON stdin/stdout adapter so the original function or data-structure task can run in the desktop arena. This short prompt excerpt is linked above; consult the original page for diagrams and additional notes.

## Input

One JSON array containing the function arguments in the listed order. Arrays, matrices, strings, numbers, and null values use JSON syntax.

Function arguments:

- `nums`: integer[]

Return type: integer[].

## Output

Print the function result as one compact JSON value. For in-place questions, print the resulting mutated value.

Print the rearranged array itself.

## Constraints

- `1 <= nums.length <= 100`
- `0 <= nums[i] <= 100`

## Tests

Sample cases match the public examples. Judge cases were generated for this repository from a reference solution and are not LeetCode's private judge data. JSON output must be compact and use the canonical order shown in the expected-output files.
