# String Compression

- **LeetCode:** [443. String Compression](https://leetcode.com/problems/string-compression)
- **Difficulty:** Medium
- **Topics:** Two Pointers, String

## Problem

Read a sequence of characters and replace each consecutive run by its character followed by the run length when the run has at least two characters. Return the compressed prefix of the modified sequence; single characters remain as they are.

This repository uses a JSON stdin/stdout adapter so the original function or data-structure task can run in the desktop arena. This short prompt excerpt is linked above; consult the original page for diagrams and additional notes.

## Input

One JSON array containing the function arguments in the listed order. Arrays, matrices, strings, numbers, and null values use JSON syntax.

Function arguments:

- `chars`: character[]

Return type: character[].

## Output

Print the compressed prefix as one compact JSON array representing the modified character sequence.

## Constraints

- 1 <= chars.length <= 2000
- Each character is a lowercase or uppercase English letter, a digit, or a symbol.

## Tests

Sample cases match the public examples. Judge cases were generated for this repository from a reference solution and are not LeetCode's private judge data. JSON output must be compact and use the canonical order shown in the expected-output files.
