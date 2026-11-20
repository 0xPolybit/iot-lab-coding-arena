# Decode String

- **LeetCode:** [394. Decode String](https://leetcode.com/problems/decode-string)
- **Difficulty:** Medium
- **Topics:** String, Stack, Recursion

## Problem

An encoded string uses the form k[text], meaning that text is repeated k times, and such groups may be nested. Decode the string according to those repetition rules. The input is always valid and literal digits never occur outside a repeat count.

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
- s consists of lowercase letters, digits, and square brackets.
- Every integer in s is between 1 and 300.
- The decoded output never exceeds 10^5 characters.

## Tests

Sample cases match the public examples. Judge cases were generated for this repository from a reference solution and are not LeetCode's private judge data. JSON output must be compact and use the canonical order shown in the expected-output files.
