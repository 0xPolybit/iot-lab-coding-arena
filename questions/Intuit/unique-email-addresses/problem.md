# Unique Email Addresses

- **LeetCode:** [929. Unique Email Addresses](https://leetcode.com/problems/unique-email-addresses)
- **Difficulty:** Easy
- **Topics:** Array, Hash Table, String

## Problem

Normalize every address: in the local part drop all dots and ignore the first plus sign along with everything after it; the domain stays unchanged. Count how many distinct normalized addresses remain.

This repository uses a JSON stdin/stdout adapter so the original function or data-structure task can run in the desktop arena. This short prompt excerpt is linked above; consult the original page for diagrams and additional notes.

## Input

One JSON array containing the function arguments in the listed order. Arrays, matrices, strings, numbers, and null values use JSON syntax.

Function arguments:

- `emails`: string[]

Return type: integer.

## Output

Print the function result as one compact JSON value. For in-place questions, print the resulting mutated value.

## Constraints

- The list has between 1 and 100 addresses.
- Each address has between 1 and 100 characters.
- Addresses consist of lowercase letters, '+', '.' and exactly one '@'.
- The local part never starts with '+'.

## Tests

Sample cases match the public examples. Judge cases were generated for this repository from a reference solution and are not LeetCode's private judge data. JSON output must be compact and use the canonical order shown in the expected-output files.
