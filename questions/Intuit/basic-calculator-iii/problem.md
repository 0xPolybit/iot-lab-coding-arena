# Basic Calculator III

- **LeetCode:** [772. Basic Calculator III](https://leetcode.com/problems/basic-calculator-iii)
- **Difficulty:** Hard
- **Topics:** Math, String, Stack, Recursion

## Problem

Evaluate an arithmetic expression of non-negative integer literals with the four operators and parentheses. Multiplication and division bind tighter than addition and subtraction, and division rounds toward zero instead of flooring.

This repository uses a JSON stdin/stdout adapter so the original function or data-structure task can run in the desktop arena. This short prompt excerpt is linked above; consult the original page for diagrams and additional notes.

## Input

One JSON array containing the function arguments in the listed order. Arrays, matrices, strings, numbers, and null values use JSON syntax.

Function arguments:

- `s`: string

Return type: integer.

## Output

Print the function result as one compact JSON value. For in-place questions, print the resulting mutated value.

## Constraints

- The expression length is between 1 and 10^4.
- The expression is valid and contains digits, '+', '-', '*', '/', '(', ')' and spaces.
- Integer division truncates toward zero.
- Every intermediate result fits in a signed 32-bit integer.

## Tests

Sample cases match the public examples. Judge cases were generated for this repository from a reference solution and are not LeetCode's private judge data. JSON output must be compact and use the canonical order shown in the expected-output files.
