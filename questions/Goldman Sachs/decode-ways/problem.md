# Decode Ways

- **LeetCode:** [91. Decode Ways](https://leetcode.com/problems/decode-ways)
- **Difficulty:** Medium
- **Topics:** String, Dynamic Programming

## Problem

A message of digits was encoded by mapping 1 to A, 2 to B, and so on through 26 to Z, then concatenating the letters' numbers. Given the digit string, count how many different letter strings could have produced it. A chunk beginning with 0 has no valid letter, so any decoding that needs one contributes nothing.

This repository uses a JSON stdin/stdout adapter so the original function or data-structure task can run in the desktop arena. This short prompt excerpt is linked above; consult the original page for diagrams and additional notes.

## Input

One JSON array containing the function arguments in the listed order. Arrays, matrices, strings, numbers, and null values use JSON syntax.

Function arguments:

- `s`: string

Return type: integer.

## Output

Print the function result as one compact JSON value. For in-place questions, print the resulting mutated value.

## Constraints

- 1 <= s.length <= 100
- s consists of digits only
- the number of distinct decodings fits in a 32-bit signed integer

## Tests

Sample cases match the public examples. Judge cases were generated for this repository from a reference solution and are not LeetCode's private judge data. JSON output must be compact and use the canonical order shown in the expected-output files.
