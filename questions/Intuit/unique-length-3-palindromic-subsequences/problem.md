# Unique Length-3 Palindromic Subsequences

- **LeetCode:** [1930. Unique Length-3 Palindromic Subsequences](https://leetcode.com/problems/unique-length-3-palindromic-subsequences)
- **Difficulty:** Medium
- **Topics:** Hash Table, String, Bit Manipulation, Prefix Sum
- **Method:** `countPalindromicSubsequence`

## Problem

Count the distinct strings of length three that are palindromes and can be formed as subsequences of s. A subsequence keeps the characters in their original order while skipping any number of positions. Each distinct palindrome is counted once, even when several index triples spell it.

This repository uses a JSON stdin/stdout adapter so the original function or data-structure task can run in the desktop arena. This short prompt excerpt is linked above; consult the original page for diagrams and additional notes.

## Input

One JSON array containing the function arguments in the listed order. Arrays, matrices, strings, numbers, and null values use JSON syntax.

Function arguments:

- `s`: string

Return type: integer.

## Output

Print the function result as one compact JSON value. For in-place questions, print the resulting mutated value.

## Constraints

- 3 <= s.length <= 10^5
- s contains only lowercase English letters.

## Tests

Sample cases match the public examples. Judge cases were generated for this repository from a reference solution and are not LeetCode's private judge data. JSON output must be compact and use the canonical order shown in the expected-output files.
