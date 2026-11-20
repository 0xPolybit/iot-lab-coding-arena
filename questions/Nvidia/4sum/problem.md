# 4Sum

- **LeetCode:** [18. 4Sum](https://leetcode.com/problems/4sum)
- **Difficulty:** Medium
- **Topics:** Array, Two Pointers, Sorting

## Problem

Find every distinct quadruplet of values from four different positions of the array whose sum equals the target. Return the quadruplets as lists of four integers.

This repository uses a JSON stdin/stdout adapter so the original function or data-structure task can run in the desktop arena. This short prompt excerpt is linked above; consult the original page for diagrams and additional notes.

## Input

One JSON array containing the function arguments in the listed order. Arrays, matrices, strings, numbers, and null values use JSON syntax.

Function arguments:

- `nums`: integer[]
- `target`: integer

Return type: integer[][].

## Output

Print the function result as one compact JSON value. For in-place questions, print the resulting mutated value.

Sort the four values inside every quadruplet in ascending order, then sort the quadruplets lexicographically.

## Constraints

- 1 <= nums.length <= 200
- -10^9 <= nums[i] <= 10^9
- -10^9 <= target <= 10^9

## Tests

Sample cases match the public examples. Judge cases were generated for this repository from a reference solution and are not LeetCode's private judge data. JSON output must be compact and use the canonical order shown in the expected-output files.
