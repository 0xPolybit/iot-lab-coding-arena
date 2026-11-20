# Word Break

- **LeetCode:** [139. Word Break](https://leetcode.com/problems/word-break)
- **Difficulty:** Medium
- **Topics:** Array, Hash Table, String, Dynamic Programming, Trie, Memoization, Brute-Force Search

## Problem

Decide whether the string can be split into a sequence of one or more dictionary words. Words may be reused any number of times, and the pieces must consume the entire string without gaps.

This repository uses a JSON stdin/stdout adapter so the original function or data-structure task can run in the desktop arena. This short prompt excerpt is linked above; consult the original page for diagrams and additional notes.

## Input

One JSON array containing the function arguments in the listed order. Arrays, matrices, strings, numbers, and null values use JSON syntax.

Function arguments:

- `s`: string
- `wordDict`: string[]

Return type: boolean.

## Output

Print the function result as one compact JSON value. For in-place questions, print the resulting mutated value.

## Constraints

- The string has between 1 and 300 characters.
- The dictionary has between 1 and 1000 words of length between 1 and 20.
- All strings consist of lowercase English letters.
- The dictionary words are distinct.

## Tests

Sample cases match the public examples. Judge cases were generated for this repository from a reference solution and are not LeetCode's private judge data. JSON output must be compact and use the canonical order shown in the expected-output files.
