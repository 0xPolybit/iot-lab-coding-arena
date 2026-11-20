# Restore IP Addresses

- **LeetCode:** [93. Restore IP Addresses](https://leetcode.com/problems/restore-ip-addresses)
- **Difficulty:** Medium
- **Topics:** String, Backtracking

## Problem

Given a string of digits, insert exactly three dots so that it splits into four non-empty parts forming a valid IPv4 address. Each part must be 0 through 255, and a part longer than one digit may not begin with zero. Return every distinct address that can be formed.

This repository uses a JSON stdin/stdout adapter so the original function or data-structure task can run in the desktop arena. This short prompt excerpt is linked above; consult the original page for diagrams and additional notes.

## Input

One JSON array containing the function arguments in the listed order. Arrays, matrices, strings, numbers, and null values use JSON syntax.

Function arguments:

- `s`: string

Return type: string[].

## Output

Print the function result as one compact JSON value. For in-place questions, print the resulting mutated value.

Sort the returned addresses as strings in ascending order.

## Constraints

- 1 <= s.length <= 20
- s consists of digits only

## Tests

Sample cases match the public examples. Judge cases were generated for this repository from a reference solution and are not LeetCode's private judge data. JSON output must be compact and use the canonical order shown in the expected-output files.
