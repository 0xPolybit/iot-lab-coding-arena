# Remove All Adjacent Duplicates in String II

- **LeetCode:** [1209. Remove All Adjacent Duplicates in String II](https://leetcode.com/problems/remove-all-adjacent-duplicates-in-string-ii)
- **Difficulty:** Medium
- **Topics:** String, Stack

## Problem

Repeatedly delete any run of exactly k equal adjacent letters from a string, joining the parts on either side after each deletion. Return the string that remains when no such run exists; the final result is unique.

This repository uses a JSON stdin/stdout adapter so the original function or data-structure task can run in the desktop arena. This short prompt excerpt is linked above; consult the original page for diagrams and additional notes.

## Input

One JSON array containing the function arguments in the listed order. Arrays, matrices, strings, numbers, and null values use JSON syntax.

Function arguments:

- `s`: string
- `k`: integer

Return type: string.

## Output

Print the function result as one compact JSON value. For in-place questions, print the resulting mutated value.

## Constraints

- 1 <= s.length <= 100000
- 2 <= k <= 10000
- s contains only lowercase English letters.

## Tests

Sample cases match the public examples. Judge cases were generated for this repository from a reference solution and are not LeetCode's private judge data. JSON output must be compact and use the canonical order shown in the expected-output files.
