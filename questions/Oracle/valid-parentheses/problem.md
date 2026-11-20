# Valid Parentheses

- **LeetCode:** [20. Valid Parentheses](https://leetcode.com/problems/valid-parentheses)
- **Difficulty:** Easy
- **Topics:** String, Stack, Bracket Sequences

## Problem

Check whether a string made only of round, square and curly brackets is well formed. Every opening bracket must be closed by the matching type, closings must appear in the reverse order of the openings, and no closing bracket may appear without an opener.

This repository uses a JSON stdin/stdout adapter so the original function or data-structure task can run in the desktop arena. This short prompt excerpt is linked above; consult the original page for diagrams and additional notes.

## Input

One JSON array containing the function arguments in the listed order. Arrays, matrices, strings, numbers, and null values use JSON syntax.

Function arguments:

- `s`: string

Return type: boolean.

## Output

Print the function result as one compact JSON value. For in-place questions, print the resulting mutated value.

## Constraints

- 1 <= s.length <= 10000
- s contains only the characters '(', ')', '[', ']', '{' and '}'.

## Tests

Sample cases match the public examples. Judge cases were generated for this repository from a reference solution and are not LeetCode's private judge data. JSON output must be compact and use the canonical order shown in the expected-output files.
