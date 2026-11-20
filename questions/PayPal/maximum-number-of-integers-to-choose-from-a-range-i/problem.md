# Maximum Number of Integers to Choose From a Range I

- **LeetCode:** [2554. Maximum Number of Integers to Choose From a Range I](https://leetcode.com/problems/maximum-number-of-integers-to-choose-from-a-range-i)
- **Difficulty:** Medium
- **Topics:** Array, Hash Table, Binary Search, Greedy, Sorting

## Problem

Pick as many distinct integers as possible from the closed range [1, n]. No chosen value may appear in banned, each integer is used at most once, and the chosen values must add up to no more than maxSum. Return the largest count achievable under those rules.

This repository uses a JSON stdin/stdout adapter so the original function or data-structure task can run in the desktop arena. This short prompt excerpt is linked above; consult the original page for diagrams and additional notes.

## Input

One JSON array containing the function arguments in the listed order. Arrays, matrices, strings, numbers, and null values use JSON syntax.

Function arguments:

- `banned`: integer[]
- `n`: integer
- `maxSum`: integer

Return type: integer.

## Output

Print the function result as one compact JSON value. For in-place questions, print the resulting mutated value.

## Constraints

- 1 <= banned.length <= 10^4
- 1 <= banned[i] <= 10^4
- 1 <= n <= 10^4
- 1 <= maxSum <= 10^9

## Tests

Sample cases match the public examples. Judge cases were generated for this repository from a reference solution and are not LeetCode's private judge data. JSON output must be compact and use the canonical order shown in the expected-output files.
