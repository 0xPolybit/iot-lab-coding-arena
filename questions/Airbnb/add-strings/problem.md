# Add Strings

- **LeetCode:** [415. Add Strings](https://leetcode.com/problems/add-strings)
- **Difficulty:** Easy
- **Topics:** Math, String, Simulation

## Problem

Two non-negative integers are given as decimal strings. Return their sum as a decimal string. The numbers may be far too large for built-in integer conversion, so the addition has to be done digit by digit.

This repository uses a JSON stdin/stdout adapter so the original function or data-structure task can run in the desktop arena. This short prompt excerpt is linked above; consult the original page for diagrams and additional notes.

## Input

One JSON array containing the function arguments in the listed order. Arrays, matrices, strings, numbers, and null values use JSON syntax.

Function arguments:

- `num1`: string
- `num2`: string

Return type: string.

## Output

Print the function result as one compact JSON value. For in-place questions, print the resulting mutated value.

## Constraints

- 1 <= num1.length, num2.length <= 10^4
- num1 and num2 consist only of decimal digits
- neither string has a leading zero unless the number is 0

## Tests

Sample cases match the public examples. Judge cases were generated for this repository from a reference solution and are not LeetCode's private judge data. JSON output must be compact and use the canonical order shown in the expected-output files.
