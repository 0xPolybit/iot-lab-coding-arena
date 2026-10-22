# Basic Calculator

- **LeetCode:** [224. Basic Calculator](https://leetcode.com/problems/basic-calculator)
- **Difficulty:** Hard
- **Topics:** Math, String, Stack, Recursion

## Problem

Given a string s representing a valid expression, implement a basic calculator to evaluate it, and return the result of the evaluation.

This repository uses a JSON stdin/stdout adapter so the original function or data-structure task can run in the desktop arena. This short prompt excerpt is linked above; consult the original page for diagrams and additional notes.

## Input

One JSON array containing the function arguments in the listed order. Arrays, matrices, strings, numbers, and null values use JSON syntax.

Function arguments:

- `s`: string

Return type: integer.

## Output

Print the function result as one compact JSON value. For in-place questions, print the resulting mutated value.

## Constraints

- 1 <= s.length <= 3 * 10^5
- s consists of digits, '+', '-', '(', ')', and ' '.
- s represents a valid expression.
- '+' is not used as a unary operation (i.e., "+1" and "+(2 + 3)" is invalid).
- '-' could be used as a unary operation (i.e., "-1" and "-(2 + 3)" is valid).
- There will be no two consecutive operators in the input.
- Every number and running calculation will fit in a signed 32-bit integer.

## Tests

Sample inputs are adapted from the public examples. Remaining public examples are included as local judge fixtures; no private LeetCode judge data is copied. JSON output must be compact and use the canonical order shown in the expected-output files.
