# Time Needed to Rearrange a Binary String

- **LeetCode:** [2380. Time Needed to Rearrange a Binary String](https://leetcode.com/problems/time-needed-to-rearrange-a-binary-string)
- **Difficulty:** Medium
- **Topics:** String, Dynamic Programming, Simulation

## Problem

A binary string changes in discrete seconds. During each second every disjoint occurrence of the pattern 01 is replaced by 10 simultaneously, so a single zero can move right by at most one position per second. The process ends when no 01 remains. Return how many seconds that takes.

This repository uses a JSON stdin/stdout adapter so the original function or data-structure task can run in the desktop arena. This short prompt excerpt is linked above; consult the original page for diagrams and additional notes.

## Input

One JSON array containing the function arguments in the listed order. Arrays, matrices, strings, numbers, and null values use JSON syntax.

Function arguments:

- `s`: string

Return type: integer.

## Output

Print the function result as one compact JSON value. For in-place questions, print the resulting mutated value.

## Constraints

- 1 <= s.length <= 1000
- s consists of the characters '0' and '1'

## Tests

Sample cases match the public examples. Judge cases were generated for this repository from a reference solution and are not LeetCode's private judge data. JSON output must be compact and use the canonical order shown in the expected-output files.
