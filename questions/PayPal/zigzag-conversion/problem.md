# Zigzag Conversion

- **LeetCode:** [6. Zigzag Conversion](https://leetcode.com/problems/zigzag-conversion)
- **Difficulty:** Medium
- **Topics:** String

## Problem

A string is written into a zigzag pattern over a fixed number of rows: the characters travel down the rows one step at a time, then up again, repeating until the string is used up. Reading the completed pattern row by row gives a new string, which is the answer. When there is a single row, or the row count is at least the string length, the input is returned unchanged.

This repository uses a JSON stdin/stdout adapter so the original function or data-structure task can run in the desktop arena. This short prompt excerpt is linked above; consult the original page for diagrams and additional notes.

## Input

One JSON array containing the function arguments in the listed order. Arrays, matrices, strings, numbers, and null values use JSON syntax.

Function arguments:

- `s`: string
- `numRows`: integer

Return type: string.

## Output

Print the function result as one compact JSON value. For in-place questions, print the resulting mutated value.

## Constraints

- 1 <= s.length <= 1000
- s contains only English letters, ',' and '.'
- 1 <= numRows <= 1000

## Tests

Sample cases match the public examples. Judge cases were generated for this repository from a reference solution and are not LeetCode's private judge data. JSON output must be compact and use the canonical order shown in the expected-output files.
