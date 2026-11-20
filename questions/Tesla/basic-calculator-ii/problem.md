# Basic Calculator II

- **LeetCode:** [227. Basic Calculator II](https://leetcode.com/problems/basic-calculator-ii)
- **Difficulty:** Medium
- **Topics:** Math, String, Stack

## Problem

Evaluate an arithmetic expression written with non-negative integers, the operators +, -, * and /, and spaces. Multiplication and division bind tighter than addition and subtraction, and division truncates toward zero.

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
- `s` contains digits, `+`, `-`, `*`, `/` and spaces, and is a valid expression.
- Every integer in the expression is between 0 and 2^31 - 1.
- The answer fits in a signed 32-bit integer.

## Tests

Sample cases match the public examples. Judge cases were generated for this repository from a reference solution and are not LeetCode's private judge data. JSON output must be compact and use the canonical order shown in the expected-output files.
