# Plus One

- **LeetCode:** [66. Plus One](https://leetcode.com/problems/plus-one)
- **Difficulty:** Easy
- **Topics:** Array, Math

## Problem

A decimal number is stored as an array of digits with the most significant digit first. Add one to the number and return the digits of the result in the same layout, growing the array when a carry creates a new leading digit.

This repository uses a JSON stdin/stdout adapter so the original function or data-structure task can run in the desktop arena. This short prompt excerpt is linked above; consult the original page for diagrams and additional notes.

## Input

One JSON array containing the function arguments in the listed order. Arrays, matrices, strings, numbers, and null values use JSON syntax.

Function arguments:

- `digits`: integer[]

Return type: integer[].

## Output

Print the function result as one compact JSON value. For in-place questions, print the resulting mutated value.

## Constraints

- The number of digits is between 1 and 100.
- Each digit is between 0 and 9.
- The digits contain no leading zero unless the number is exactly 0.

## Tests

Sample cases match the public examples. Judge cases were generated for this repository from a reference solution and are not LeetCode's private judge data. JSON output must be compact and use the canonical order shown in the expected-output files.
