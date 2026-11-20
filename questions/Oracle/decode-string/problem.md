# Decode String

- **LeetCode:** [394. Decode String](https://leetcode.com/problems/decode-string)
- **Difficulty:** Medium
- **Topics:** String, Stack, Recursion

## Problem

Decode a string written with repeat markers of the form k[...], where the bracketed part is duplicated k times. Markers may nest, and the input is always valid.

This repository uses a JSON stdin/stdout adapter so the original function or data-structure task can run in the desktop arena. This short prompt excerpt is linked above; consult the original page for diagrams and additional notes.

## Input

One JSON array containing the function arguments in the listed order. Arrays, matrices, strings, numbers, and null values use JSON syntax.

Function arguments:

- `s`: string

Return type: string.

## Output

Print the function result as one compact JSON value. For in-place questions, print the resulting mutated value.

## Constraints

- 1 <= s.length <= 30
- s consists of lowercase English letters, digits, and square brackets '[]'.
- s is guaranteed to be a valid input.
- All repeat counts in s are in the range [1, 300].
- The decoded string never exceeds 10^5 characters.

## Tests

Sample cases match the public examples. Judge cases were generated for this repository from a reference solution and are not LeetCode's private judge data. JSON output must be compact and use the canonical order shown in the expected-output files.
