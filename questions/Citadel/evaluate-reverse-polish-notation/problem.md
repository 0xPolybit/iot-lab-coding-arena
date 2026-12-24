# Evaluate Reverse Polish Notation

- **LeetCode:** [150. Evaluate Reverse Polish Notation](https://leetcode.com/problems/evaluate-reverse-polish-notation)
- **Difficulty:** Medium
- **Topics:** Array, Math, Stack

## Problem

Evaluate an arithmetic expression given in reverse Polish notation. Division truncates toward zero, and every intermediate value fits in a signed 32-bit integer.

This repository uses a JSON stdin/stdout adapter so the original function or data-structure task can run in the desktop arena. This short prompt excerpt is linked above; consult the original page for diagrams and additional notes.

## Input

One JSON array containing the function arguments in the listed order. Arrays, matrices, strings, numbers, and null values use JSON syntax.

Function arguments:

- `tokens`: string[]

Return type: integer.

## Output

Print the function result as one compact JSON value. For in-place questions, print the resulting mutated value.

## Constraints

- `1 <= tokens.length <= 10^4`
- Each token is `+`, `-`, `*`, `/`, or an integer between `-200` and `200`.
- The expression is valid and never divides by zero.

## Tests

Sample cases match the public examples. Judge cases were generated for this repository from a reference solution and are not LeetCode's private judge data. JSON output must be compact and use the canonical order shown in the expected-output files.
