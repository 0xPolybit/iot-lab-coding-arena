# Generate Parentheses

- **LeetCode:** [22. Generate Parentheses](https://leetcode.com/problems/generate-parentheses)
- **Difficulty:** Medium
- **Topics:** String, Dynamic Programming, Backtracking, Bracket Sequences

## Problem

Given n pairs of parentheses, generate every string of length 2n that is well formed. A string is well formed when every prefix has at least as many opening as closing brackets and the two totals are equal in the end. Return the strings in lexicographic order, which is the order the public examples use.

This repository uses a JSON stdin/stdout adapter so the original function or data-structure task can run in the desktop arena. This short prompt excerpt is linked above; consult the original page for diagrams and additional notes.

## Input

One JSON array containing the function arguments in the listed order. Arrays, matrices, strings, numbers, and null values use JSON syntax.

Function arguments:

- `n`: integer

Return type: string[].

## Output

Print the function result as one compact JSON value. For in-place questions, print the resulting mutated value. Sort the strings lexicographically, as the public example does.

## Constraints

- 1 <= n <= 8

## Tests

Sample cases match the public examples. Judge cases were generated for this repository from a reference solution and are not LeetCode's private judge data. JSON output must be compact and use the canonical order shown in the expected-output files.
