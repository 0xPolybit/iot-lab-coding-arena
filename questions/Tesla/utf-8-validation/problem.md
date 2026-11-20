# UTF-8 Validation

- **LeetCode:** [393. UTF-8 Validation](https://leetcode.com/problems/utf-8-validation)
- **Difficulty:** Medium
- **Topics:** Array, Bit Manipulation

## Problem

Each integer in an array stands for one byte, using only its low eight bits. Decide whether the bytes form a valid UTF-8 encoding under the usual 1-to-4 byte patterns.

This repository uses a JSON stdin/stdout adapter so the original function or data-structure task can run in the desktop arena. This short prompt excerpt is linked above; consult the original page for diagrams and additional notes.

## Input

One JSON array containing the function arguments in the listed order. Arrays, matrices, strings, numbers, and null values use JSON syntax.

Function arguments:

- `data`: integer[]

Return type: boolean.

## Output

Print the function result as one compact JSON value. For in-place questions, print the resulting mutated value.

## Constraints

- `1 <= data.length <= 2 * 10^4`
- `0 <= data[i] <= 255`

## Tests

Sample cases match the public examples. Judge cases were generated for this repository from a reference solution and are not LeetCode's private judge data. JSON output must be compact and use the canonical order shown in the expected-output files.
