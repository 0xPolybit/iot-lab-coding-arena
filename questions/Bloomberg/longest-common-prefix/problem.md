# Longest Common Prefix

- **LeetCode:** [14. Longest Common Prefix](https://leetcode.com/problems/longest-common-prefix)
- **Difficulty:** Easy
- **Topics:** Array, String, Trie

## Problem

Given a list of lowercase words, find the longest starting fragment shared by every word. If the words do not share even one leading character, return the empty string. The array always has at least one word, and a word may itself be empty.

This repository uses a JSON stdin/stdout adapter so the original function or data-structure task can run in the desktop arena. This short prompt excerpt is linked above; consult the original page for diagrams and additional notes.

## Input

One JSON array containing the function arguments in the listed order. Arrays, matrices, strings, numbers, and null values use JSON syntax.

Function arguments:

- `strs`: string[]

Return type: string.

## Output

Print the function result as one compact JSON value. For in-place questions, print the resulting mutated value.


## Constraints

- `1 <= strs.length <= 200`
- `0 <= strs[i].length <= 200`
- `strs[i]` consists of lowercase English letters only.

## Tests

Sample cases match the public examples. Judge cases were generated for this repository from a reference solution and are not LeetCode's private judge data. JSON output must be compact and use the canonical order shown in the expected-output files.
