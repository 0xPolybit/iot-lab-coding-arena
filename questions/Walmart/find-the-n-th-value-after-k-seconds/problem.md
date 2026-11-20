# Find the N-th Value After K Seconds

- **LeetCode:** [3179. Find the N-th Value After K Seconds](https://leetcode.com/problems/find-the-n-th-value-after-k-seconds)
- **Difficulty:** Medium
- **Topics:** Array, Math, Simulation, Combinatorics, Prefix Sum

## Problem

Start with an array of n ones. Each second, replace every element by the sum of all elements up to and including it, which is a prefix-sum pass. Return the last element after k seconds, reduced modulo 1,000,000,007.

This repository uses a JSON stdin/stdout adapter so the original function or data-structure task can run in the desktop arena. This short prompt excerpt is linked above; consult the original page for diagrams and additional notes.

## Input

One JSON array containing the function arguments in the listed order. Arrays, matrices, strings, numbers, and null values use JSON syntax.

Function arguments:

- `n`: integer
- `k`: integer

Return type: integer.

## Output

Print the function result as one compact JSON value. For in-place questions, print the resulting mutated value.

## Constraints

- 1 <= n, k <= 1000

## Tests

Sample cases match the public examples. Judge cases were generated for this repository from a reference solution and are not LeetCode's private judge data. JSON output must be compact and use the canonical order shown in the expected-output files.
