# Maximum Number of Occurrences of a Substring

- **LeetCode:** [1297. Maximum Number of Occurrences of a Substring](https://leetcode.com/problems/maximum-number-of-occurrences-of-a-substring)
- **Difficulty:** Medium
- **Topics:** Hash Table, String, Sliding Window

## Problem

Count occurrences of substrings whose length is between minSize and maxSize and whose number of distinct letters is at most maxLetters. Return the largest occurrence count; overlapping occurrences count separately.

This repository uses a JSON stdin/stdout adapter so the original function or data-structure task can run in the desktop arena. This short prompt excerpt is linked above; consult the original page for diagrams and additional notes.

## Input

One JSON array containing the function arguments in the listed order. Arrays, matrices, strings, numbers, and null values use JSON syntax.

Function arguments:

- `s`: string
- `maxLetters`: integer
- `minSize`: integer
- `maxSize`: integer

Return type: integer.

## Output

Print the function result as one compact JSON value.

## Constraints

- 1 <= s.length <= 10^5
- 1 <= maxLetters <= 26
- 1 <= minSize <= maxSize <= min(26, s.length)
- s contains only lowercase English letters.

## Tests

Sample cases match the public examples. Judge cases were generated for this repository from a reference solution and are not LeetCode's private judge data. JSON output must be compact and use the canonical order shown in the expected-output files.
