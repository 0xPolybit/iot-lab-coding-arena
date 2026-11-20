# Burst Balloons

- **LeetCode:** [312. Burst Balloons](https://leetcode.com/problems/burst-balloons)
- **Difficulty:** Hard
- **Topics:** Array, Dynamic Programming

## Problem

A row of balloons carries integer values. Bursting balloon i earns nums[i-1] * nums[i] * nums[i+1] coins, where a missing neighbor counts as a balloon painted with 1. Burst every balloon in some order and return the maximum total coins obtainable.

This repository uses a JSON stdin/stdout adapter so the original function or data-structure task can run in the desktop arena. This short prompt excerpt is linked above; consult the original page for diagrams and additional notes.

## Input

One JSON array containing the function arguments in the listed order. Arrays, matrices, strings, numbers, and null values use JSON syntax.

Function arguments:

- `nums`: integer[]

Return type: integer.

## Output

Print the function result as one compact JSON value. For in-place questions, print the resulting mutated value.

## Constraints

- 1 <= nums.length <= 300
- 0 <= nums[i] <= 100

## Tests

Sample cases match the public examples. Judge cases were generated for this repository from a reference solution and are not LeetCode's private judge data. JSON output must be compact and use the canonical order shown in the expected-output files.
