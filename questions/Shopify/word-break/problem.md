# Word Break

- **LeetCode:** [139. Word Break](https://leetcode.com/problems/word-break)
- **Difficulty:** Medium
- **Topics:** Array, Hash Table, String, Dynamic Programming, Trie, Memoization

## Problem

Given a string and a dictionary of words, decide whether the string can be split into a sequence of dictionary words. Words may be reused as often as needed, and no characters may be skipped.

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

- 1 <= s.length <= 300
- 1 <= wordDict.length <= 1000
- 1 <= wordDict[i].length <= 20
- s and wordDict[i] consist of lowercase English letters
- All words in wordDict are distinct

## Tests

Sample cases match the public examples. Judge cases were generated for this repository from a reference solution and are not LeetCode's private judge data. JSON output must be compact and use the canonical order shown in the expected-output files.
