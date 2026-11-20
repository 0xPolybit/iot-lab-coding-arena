# Basic Calculator

- **LeetCode:** [224. Basic Calculator](https://leetcode.com/problems/basic-calculator)
- **Difficulty:** Hard
- **Topics:** Math, String, Stack, Recursion

## Problem

Evaluate a valid arithmetic expression containing non-negative integers, plus and minus signs, parentheses and spaces. Unary minus may appear, and the result fits in a signed 32-bit integer.

This repository uses a JSON stdin/stdout adapter so the original function or data-structure task can run in the desktop arena. This short prompt excerpt is linked above; consult the original page for diagrams and additional notes.

## Input

One JSON array containing the function arguments in the listed order. Arrays, matrices, strings, numbers, and null values use JSON syntax.

Function arguments:

- `s`: string

Return type: integer.

## Output

Print the function result as one compact JSON value. For in-place questions, print the resulting mutated value.

## Constraints

- `1 <= s.length <= 3 * 10^5`
- `s` contains digits, `+`, `-`, `(`, `)` and spaces, and is a valid expression.
- Unary `-` may appear; unary `+` does not.
- No two operators are consecutive.
- Every value and intermediate result fits in a signed 32-bit integer.

## Tests

Sample cases match the public examples. Judge cases were generated for this repository from a reference solution and are not LeetCode's private judge data. JSON output must be compact and use the canonical order shown in the expected-output files.
