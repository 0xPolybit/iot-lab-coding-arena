# Valid Parentheses

- **LeetCode:** [20. Valid Parentheses](https://leetcode.com/problems/valid-parentheses)
- **Difficulty:** Easy
- **Topics:** String, Stack, Bracket Sequences

## Problem

You are given a string made only of the six bracket characters, namely round, square and curly openers and closers. Decide whether the brackets are balanced, meaning every closing bracket matches the most recent unmatched opening bracket of the same type. A string with a mismatched pair, an extra closer, or an opener left unclosed is invalid.

This repository uses a JSON stdin/stdout adapter so the original function or data-structure task can run in the desktop arena. This short prompt excerpt is linked above; consult the original page for diagrams and additional notes.

## Input

One JSON array containing the function arguments in the listed order. Arrays, matrices, strings, numbers, and null values use JSON syntax.

Function arguments:

- `s`: string

Return type: boolean.

## Output

Print the function result as one compact JSON value. For in-place questions, print the resulting mutated value.

## Constraints

- 1 <= s.length <= 10^4
- s consists only of the characters '(', ')', '[', ']', '{' and '}'.

## Tests

Sample cases match the public examples. Judge cases were generated for this repository from a reference solution and are not LeetCode's private judge data. JSON output must be compact and use the canonical order shown in the expected-output files.
