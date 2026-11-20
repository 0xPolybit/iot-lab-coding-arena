# Valid Anagram

- **LeetCode:** [242. Valid Anagram](https://leetcode.com/problems/valid-anagram)
- **Difficulty:** Easy
- **Topics:** Hash Table, String, Sorting

## Problem

Two strings are anagrams when one can be rearranged into the other using every character exactly once. Return true when the second string is an anagram of the first, and false otherwise. Comparing character frequencies in one pass is enough.

This repository uses a JSON stdin/stdout adapter so the original function or data-structure task can run in the desktop arena. This short prompt excerpt is linked above; consult the original page for diagrams and additional notes.

## Input

One JSON array containing the function arguments in the listed order. Arrays, matrices, strings, numbers, and null values use JSON syntax.

Function arguments:

- `s`: string
- `t`: string

Return type: boolean.

## Output

Print the function result as one compact JSON value. For in-place questions, print the resulting mutated value.

## Constraints

- `1 <= s.length, t.length <= 5 * 10^4`
- `s` and `t` consist of lowercase English letters.

## Tests

Sample cases match the public examples. Judge cases were generated for this repository from a reference solution and are not LeetCode's private judge data. JSON output must be compact and use the canonical order shown in the expected-output files.
