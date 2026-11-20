# Minimum Limit of Balls in a Bag

- **LeetCode:** [1760. Minimum Limit of Balls in a Bag](https://leetcode.com/problems/minimum-limit-of-balls-in-a-bag)
- **Difficulty:** Medium
- **Topics:** Array, Binary Search

## Problem

Each operation splits one bag into two non-empty bags whose sizes add up to the original. Using at most the given number of operations, minimize the size of the largest bag that remains.

This repository uses a JSON stdin/stdout adapter so the original function or data-structure task can run in the desktop arena. This short prompt excerpt is linked above; consult the original page for diagrams and additional notes.

## Input

One JSON array containing the function arguments in the listed order. Arrays, matrices, strings, numbers, and null values use JSON syntax.

Function arguments:

- `nums`: integer[]
- `maxOperations`: integer

Return type: integer.

## Output

Print the function result as one compact JSON value. For in-place questions, print the resulting mutated value.

## Constraints

- The number of bags is between 1 and 10^5.
- Each bag size and the operation budget are between 1 and 10^9.

## Tests

Sample cases match the public examples. Judge cases were generated for this repository from a reference solution and are not LeetCode's private judge data. JSON output must be compact and use the canonical order shown in the expected-output files.
