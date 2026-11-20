# Group Anagrams

- **LeetCode:** [49. Group Anagrams](https://leetcode.com/problems/group-anagrams)
- **Difficulty:** Medium
- **Topics:** Array, Hash Table, String, Sorting

## Problem

Group the given strings so that strings which are anagrams of one another share a group. Every string belongs to exactly one group, and a group keeps all copies of the same string.

This repository uses a JSON stdin/stdout adapter so the original function or data-structure task can run in the desktop arena. This short prompt excerpt is linked above; consult the original page for diagrams and additional notes.

## Input

One JSON array containing the function arguments in the listed order. Arrays, matrices, strings, numbers, and null values use JSON syntax.

Function arguments:

- `strs`: string[]

Return type: string[][].

## Output

Print the function result as one compact JSON value. For in-place questions, print the resulting mutated value.

Sort the strings inside each group alphabetically, then sort the groups by their sorted contents compared element by element.

## Constraints

- 1 <= strs.length <= 10^4
- 0 <= strs[i].length <= 100
- strs[i] consists of lowercase English letters

## Tests

Sample cases match the public examples. Judge cases were generated for this repository from a reference solution and are not LeetCode's private judge data. JSON output must be compact and use the canonical order shown in the expected-output files.
