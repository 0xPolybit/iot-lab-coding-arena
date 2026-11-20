# Shortest Uncommon Substring in an Array

- **LeetCode:** [3076. Shortest Uncommon Substring in an Array](https://leetcode.com/problems/shortest-uncommon-substring-in-an-array)
- **Difficulty:** Medium
- **Topics:** Array, Hash Table, String, Trie

## Problem

For every string in the array, find the shortest substring of it that does not occur as a substring of any other string in the array. When several substrings tie for the shortest length, take the lexicographically smallest one, and use the empty string when no such substring exists. Return the answers in the original order.

This repository uses a JSON stdin/stdout adapter so the original function or data-structure task can run in the desktop arena. This short prompt excerpt is linked above; consult the original page for diagrams and additional notes.

## Input

One JSON array containing the function arguments in the listed order. Arrays, matrices, strings, numbers, and null values use JSON syntax.

Function arguments:

- `arr`: string[]

Return type: string[].

## Output

Print the function result as one compact JSON value. For in-place questions, print the resulting mutated value.

## Constraints

- 1 <= arr.length <= 100
- 1 <= arr[i].length <= 20
- arr[i] consists only of lowercase English letters

## Tests

Sample cases match the public examples. Judge cases were generated for this repository from a reference solution and are not LeetCode's private judge data. JSON output must be compact and use the canonical order shown in the expected-output files.
