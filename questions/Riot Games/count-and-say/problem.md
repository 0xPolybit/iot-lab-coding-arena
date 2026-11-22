# Count and Say

- **LeetCode:** [38. Count and Say](https://leetcode.com/problems/count-and-say)
- **Difficulty:** Medium
- **Topics:** String
- **Method:** `countAndSay`

## Problem

The count-and-say sequence starts with term 1, which is "1". Each later term is the run-length encoding of the previous term: scan its digits, group each run of equal digits, and write the length of the run followed by the digit. For example, "1211" becomes "111221". Return the nth term of the sequence.

This repository uses a JSON stdin/stdout adapter so the original function or data-structure task can run in the desktop arena. This short prompt excerpt is linked above; consult the original page for diagrams and additional notes.

## Input

One JSON array containing the function arguments in the listed order. Arrays, matrices, strings, numbers, and null values use JSON syntax.

Function arguments:

- `n`: integer

Return type: string.

## Output

Print the function result as one compact JSON value. For in-place questions, print the resulting mutated value.

## Constraints

- 1 <= n <= 30

## Tests

Sample cases match the public examples. Judge cases were generated for this repository from a reference solution and are not LeetCode's private judge data. JSON output must be compact and use the canonical order shown in the expected-output files.
