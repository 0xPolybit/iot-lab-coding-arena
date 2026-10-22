# Counter

- **LeetCode:** [2620. Counter](https://leetcode.com/problems/counter)
- **Difficulty:** Easy
- **Topics:** Not tagged

## Problem

Given an integer n, return a counter function.

This repository uses a JSON stdin/stdout adapter so the original function or data-structure task can run in the desktop arena. This short prompt excerpt is linked above; consult the original page for diagrams and additional notes.

## Input

One JSON array containing the function arguments in the listed order. Arrays, matrices, strings, numbers, and null values use JSON syntax.

Function arguments:

- `n`: integer
- `calls`: string[]

Return type: integer.

## Output

Print the sequence returned by the counter calls as one JSON array.

## Constraints

- -1000^ <= n <= 1000
- 0 <= calls.length <= 1000
- calls[i] === "call"

## Tests

Sample inputs are adapted from the public examples. Remaining public examples are included as local judge fixtures; no private LeetCode judge data is copied. JSON output must be compact and use the canonical order shown in the expected-output files.
