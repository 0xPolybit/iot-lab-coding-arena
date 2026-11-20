# 3Sum

- **LeetCode:** [15. 3Sum](https://leetcode.com/problems/3sum)
- **Difficulty:** Medium
- **Topics:** Array, Two Pointers, Sorting

## Problem

Given an integer array, find every set of three different positions whose values sum to zero. The same value triple must not be reported twice. Return the triplets in ascending order and the list of triplets sorted lexicographically.

This repository uses a JSON stdin/stdout adapter so the original function or data-structure task can run in the desktop arena. This short prompt excerpt is linked above; consult the original page for diagrams and additional notes.

## Input

One JSON array containing the function arguments in the listed order. Arrays, matrices, strings, numbers, and null values use JSON syntax.

Function arguments:

- `nums`: integer[]

Return type: integer[][].

## Output

Print the function result as one compact JSON value. For in-place questions, print the resulting mutated value. Order each triplet ascending and sort the triplets lexicographically.

## Constraints

- 3 <= nums.length <= 3000
- -10^5 <= nums[i] <= 10^5

## Tests

Sample cases match the public examples. Judge cases were generated for this repository from a reference solution and are not LeetCode's private judge data. JSON output must be compact and use the canonical order shown in the expected-output files.
