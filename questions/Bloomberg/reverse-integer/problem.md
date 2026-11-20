# Reverse Integer

- **LeetCode:** [7. Reverse Integer](https://leetcode.com/problems/reverse-integer)
- **Difficulty:** Medium
- **Topics:** Math

## Problem

Take a signed 32-bit integer and reverse the order of its decimal digits, keeping the sign. If the reversed value would no longer fit in a signed 32-bit integer, answer 0 instead. Any zeros that end up at the front of the reversed digits are simply dropped.

This repository uses a JSON stdin/stdout adapter so the original function or data-structure task can run in the desktop arena. This short prompt excerpt is linked above; consult the original page for diagrams and additional notes.

## Input

One JSON array containing the function arguments in the listed order. Arrays, matrices, strings, numbers, and null values use JSON syntax.

Function arguments:

- `x`: integer

Return type: integer.

## Output

Print the function result as one compact JSON value. For in-place questions, print the resulting mutated value.


## Constraints

- `-2^31 <= x <= 2^31 - 1`
- Values outside the 32-bit signed range after reversal produce `0`.

## Tests

Sample cases match the public examples. Judge cases were generated for this repository from a reference solution and are not LeetCode's private judge data. JSON output must be compact and use the canonical order shown in the expected-output files.
