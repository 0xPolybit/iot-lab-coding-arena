# Valid Word Abbreviation

- **LeetCode:** [408. Valid Word Abbreviation](https://leetcode.com/problems/valid-word-abbreviation)
- **Difficulty:** Easy
- **Topics:** Two Pointers, String

## Problem

A word abbreviation replaces disjoint, non-empty runs of letters with their lengths. Determine whether the abbreviation expands to exactly the given word; a numeric run cannot begin with zero.

This repository uses a JSON stdin/stdout adapter so the original function or data-structure task can run in the desktop arena. This short prompt excerpt is linked above; consult the original page for diagrams and additional notes.

## Input

One JSON array containing the function arguments in the listed order. Arrays, matrices, strings, numbers, and null values use JSON syntax.

Function arguments:

- `word`: string
- `abbr`: string

Return type: boolean.

## Output

Print the function result as one compact JSON value. For in-place questions, print the resulting mutated value.

## Constraints

- The word length is between 1 and 20.
- The abbreviation length is between 1 and 10.
- The word contains only lowercase English letters.
- The abbreviation contains only lowercase English letters and digits.
- Every numeric value represented in the abbreviation fits in a 32-bit integer.

## Tests

Sample cases match the public examples. Judge cases were generated for this repository from a reference solution and are not LeetCode's private judge data. JSON output must be compact and use the canonical order shown in the expected-output files.
