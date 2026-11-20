# Number of Substrings With Fixed Ratio

- **LeetCode:** [2489. Number of Substrings With Fixed Ratio](https://leetcode.com/problems/number-of-substrings-with-fixed-ratio)
- **Difficulty:** Medium
- **Topics:** Hash Table, Math, String, Prefix Sum

## Problem

Count the substrings of a binary string whose number of zeros and number of ones are in exactly the ratio num1 : num2. Track prefix counts with a running difference and a hash map to avoid checking every substring separately.

This repository uses a JSON stdin/stdout adapter so the original function or data-structure task can run in the desktop arena. This short prompt excerpt is linked above; consult the original page for diagrams and additional notes.

## Input

One JSON array containing the function arguments in the listed order. Arrays, matrices, strings, numbers, and null values use JSON syntax.

Function arguments:

- `s`: string
- `num1`: integer
- `num2`: integer

Return type: integer.

## Output

Print the function result as one compact JSON value. For in-place questions, print the resulting mutated value.

## Constraints

- The length of the binary string is between 1 and 10^5.
- Every character is '0' or '1'.
- num1 and num2 are between 1 and 10^5.

## Tests

Sample cases match the public examples. Judge cases were generated for this repository from a reference solution and are not LeetCode's private judge data. JSON output must be compact and use the canonical order shown in the expected-output files.
