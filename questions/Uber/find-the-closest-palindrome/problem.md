# Find the Closest Palindrome

- **LeetCode:** [564. Find the Closest Palindrome](https://leetcode.com/problems/find-the-closest-palindrome)
- **Difficulty:** Hard
- **Topics:** Math, String

## Problem

Given a positive integer written as a decimal string, find the closest integer that is a palindrome and is not equal to the given number. If two palindromes are equally close, return the smaller one. The answer can have more digits than the input, for example when the input is made only of nines. Mirroring nearby prefixes and checking the boundary forms 10^k - 1 and 10^k + 1 covers every possibility.

This repository uses a JSON stdin/stdout adapter so the original function or data-structure task can run in the desktop arena. This short prompt excerpt is linked above; consult the original page for diagrams and additional notes.

## Input

One JSON array containing the function arguments in the listed order. Arrays, matrices, strings, numbers, and null values use JSON syntax.

Function arguments:

- `n`: string

Return type: string.

## Output

Print the function result as one compact JSON value. For in-place questions, print the resulting mutated value.

## Constraints

- `1 <= n.length <= 18`
- `n` consists of only digits.
- `n` does not have leading zeros.
- `n` represents an integer in the range `[1, 10^18 - 1]`.

## Tests

Sample cases match the public examples. Judge cases were generated for this repository from a reference solution and are not LeetCode's private judge data. JSON output must be compact and use the canonical order shown in the expected-output files.
