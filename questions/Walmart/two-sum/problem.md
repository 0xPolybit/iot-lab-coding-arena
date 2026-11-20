# Two Sum

- **LeetCode:** [1. Two Sum](https://leetcode.com/problems/two-sum)
- **Difficulty:** Easy
- **Topics:** Array, Hash Table

## Problem

Given an array of integers and a target value, find two different positions whose values add up to the target and return those two indices. Every test input is guaranteed to have exactly one such pair, so the answer is unique. The expected files list the smaller index first.

This repository uses a JSON stdin/stdout adapter so the original function or data-structure task can run in the desktop arena. This short prompt excerpt is linked above; consult the original page for diagrams and additional notes.

## Input

One JSON array containing the function arguments in the listed order. Arrays, matrices, strings, numbers, and null values use JSON syntax.

Function arguments:

- `nums`: integer[]
- `target`: integer

Return type: integer[].

## Output

Print the function result as one compact JSON value. For in-place questions, print the resulting mutated value. List the pair with the smaller index first.

## Constraints

- 2 <= nums.length <= 10^4
- -10^9 <= nums[i] <= 10^9
- -10^9 <= target <= 10^9
- Exactly one valid answer exists for every input.

## Tests

Sample cases match the public examples. Judge cases were generated for this repository from a reference solution and are not LeetCode's private judge data. JSON output must be compact and use the canonical order shown in the expected-output files.
