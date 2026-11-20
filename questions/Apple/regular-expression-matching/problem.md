# Regular Expression Matching

- **LeetCode:** [10. Regular Expression Matching](https://leetcode.com/problems/regular-expression-matching)
- **Difficulty:** Hard
- **Topics:** String, Dynamic Programming, Recursion

## Problem

Check whether the pattern matches the entire input string. A period matches one character, and an asterisk lets the preceding pattern character match zero or more times.

This repository uses a JSON stdin/stdout adapter so the original function or data-structure task can run in the desktop arena. This short prompt excerpt is linked above; consult the original page for diagrams and additional notes.

## Input

One JSON array containing the function arguments in the listed order. Arrays, matrices, strings, numbers, and null values use JSON syntax.

Function arguments:

- `s`: string
- `p`: string

Return type: boolean

## Output

Print the function result as one compact JSON value. For in-place questions, print the resulting mutated value.

## Constraints

- 1 <= s.length <= 20
- 1 <= p.length <= 20
- s contains only lowercase English letters.
- p contains only lowercase English letters, periods, and asterisks.
- Every asterisk in p follows a valid preceding character.

## Tests

Sample cases match the public examples. Judge cases were generated for this repository from a reference solution and are not LeetCode's private judge data. JSON output must be compact and use the canonical order shown in the expected-output files.
