# Roman to Integer

- **LeetCode:** [13. Roman to Integer](https://leetcode.com/problems/roman-to-integer)
- **Difficulty:** Easy
- **Topics:** Hash Table, Math, String

## Problem

Roman numerals build numbers from seven symbols, and six subtractive pairs such as IV and CM turn a smaller symbol in front of a larger one into a subtraction. Convert a valid Roman numeral to its integer value. Reading left to right and subtracting a symbol whenever the next symbol is larger handles every case.

This repository uses a JSON stdin/stdout adapter so the original function or data-structure task can run in the desktop arena. This short prompt excerpt is linked above; consult the original page for diagrams and additional notes.

## Input

One JSON array containing the function arguments in the listed order. Arrays, matrices, strings, numbers, and null values use JSON syntax.

Function arguments:

- `s`: string

Return type: integer.

## Output

Print the function result as one compact JSON value. For in-place questions, print the resulting mutated value.

## Constraints

- `1 <= s.length <= 15`
- `s` contains only the characters `I`, `V`, `X`, `L`, `C`, `D`, `M`.
- `s` is a valid Roman numeral representing a value in `[1, 3999]`.

## Tests

Sample cases match the public examples. Judge cases were generated for this repository from a reference solution and are not LeetCode's private judge data. JSON output must be compact and use the canonical order shown in the expected-output files.
