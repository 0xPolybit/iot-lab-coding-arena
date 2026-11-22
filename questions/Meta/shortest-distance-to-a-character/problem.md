# Shortest Distance to a Character

- **LeetCode:** [821. Shortest Distance to a Character](https://leetcode.com/problems/shortest-distance-to-a-character)
- **Difficulty:** Easy
- **Topics:** Array, Two Pointers, String
- **Method:** `shortestToChar`

## Problem

Given a string s and a character c that appears in s, compute for every index i the distance from i to the nearest index where s holds c. The distance between two indices is the absolute difference of the indices.

This repository uses a JSON stdin/stdout adapter so the original function or data-structure task can run in the desktop arena. This short prompt excerpt is linked above; consult the original page for diagrams and additional notes.

## Input

One JSON array containing the function arguments in the listed order. Arrays, matrices, strings, numbers, and null values use JSON syntax.

Function arguments:

- `s`: string
- `c`: character

Return type: integer[].

## Output

Print the function result as one compact JSON value. For in-place questions, print the resulting mutated value.

## Constraints

- 1 <= s.length <= 10^4
- s and c use only lowercase English letters.
- c occurs at least once in s.

## Tests

Sample cases match the public examples. Judge cases were generated for this repository from a reference solution and are not LeetCode's private judge data. JSON output must be compact and use the canonical order shown in the expected-output files.
