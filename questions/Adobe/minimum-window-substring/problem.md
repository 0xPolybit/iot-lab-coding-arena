# Minimum Window Substring

- **LeetCode:** [76. Minimum Window Substring](https://leetcode.com/problems/minimum-window-substring)
- **Difficulty:** Hard
- **Topics:** Hash Table, String, Sliding Window

## Problem

Find the shortest contiguous substring of s that contains every character of t with the required multiplicity. Return an empty string when no such window exists. If several windows tie for the shortest length, return the leftmost one.

This repository uses a JSON stdin/stdout adapter so the original function or data-structure task can run in the desktop arena. This short prompt excerpt is linked above; consult the original page for diagrams and additional notes.

## Input

One JSON array containing the function arguments in the listed order. Arrays, matrices, strings, numbers, and null values use JSON syntax.

Function arguments:

- `s`: string
- `t`: string

Return type: string.

## Output

Print the function result as one compact JSON value. For in-place questions, print the resulting mutated value.

## Constraints

- m == s.length
- n == t.length
- 1 <= m, n <= 10^5
- s and t consist of uppercase and lowercase English letters.

## Tests

Sample cases match the public examples. Judge cases were generated for this repository from a reference solution and are not LeetCode's private judge data. JSON output must be compact and use the canonical order shown in the expected-output files.
