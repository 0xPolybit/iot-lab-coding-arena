# Group Anagrams

- **LeetCode:** [49. Group Anagrams](https://leetcode.com/problems/group-anagrams)
- **Difficulty:** Medium
- **Topics:** Array, Hash Table, String, Sorting

## Problem

Partition a list of words into groups so that every group holds words that are anagrams of one another. Each word belongs to exactly one group, and groups are emitted in a canonical order rather than an arbitrary one.

This repository uses a JSON stdin/stdout adapter so the original function or data-structure task can run in the desktop arena. This short prompt excerpt is linked above; consult the original page for diagrams and additional notes.

## Input

One JSON array containing the function arguments in the listed order. Arrays, matrices, strings, numbers, and null values use JSON syntax.

Function arguments:

- `strs`: string[]

Return type: string[][].

## Output

Print the function result as one compact JSON value. For in-place questions, print the resulting mutated value. Groups appear in the order of their first member in the input, and the words inside each group are sorted lexicographically.

## Constraints

- 1 <= strs.length <= 10^4
- 0 <= strs[i].length <= 100
- strs[i] consists of lowercase English letters

## Tests

Sample cases match the public examples. Judge cases were generated for this repository from a reference solution and are not LeetCode's private judge data. JSON output must be compact and use the canonical order shown in the expected-output files.
