# Group Anagrams

- **LeetCode:** [49. Group Anagrams](https://leetcode.com/problems/group-anagrams)
- **Difficulty:** Medium
- **Topics:** Array, Hash Table, String, Sorting

## Problem

Partition the strings into groups that are anagrams of one another. Sort strings within each group and sort groups lexicographically for a canonical result. Each group and the outer list of groups are sorted lexicographically.

This repository uses a JSON stdin/stdout adapter so the original function or data-structure task can run in the desktop arena. This short prompt excerpt is linked above; consult the original page for diagrams and additional notes.

## Input

One JSON array containing the function arguments in the listed order. Arrays, matrices, strings, numbers, and null values use JSON syntax.

Function arguments:

- `strs`: string[]

Return type: string[][].

## Output

Print the function result as one compact JSON value. For in-place questions, print the resulting mutated value.

## Constraints

- There are between 1 and 10^4 strings.
- Each string has length from 0 through 100 and contains lowercase English letters.

## Tests

Sample cases match the public examples. Judge cases were generated for this repository from a reference solution and are not LeetCode's private judge data. JSON output must be compact and use the canonical order shown in the expected-output files.
