# Koko Eating Bananas

- **LeetCode:** [875. Koko Eating Bananas](https://leetcode.com/problems/koko-eating-bananas)
- **Difficulty:** Medium
- **Topics:** Array, Binary Search

## Problem

Koko eats bananas at a constant speed of k per hour, spending a whole hour on a pile even when it has fewer than k bananas. Given the pile sizes and the hours available, return the smallest integer speed that finishes every pile in time.

This repository uses a JSON stdin/stdout adapter so the original function or data-structure task can run in the desktop arena. This short prompt excerpt is linked above; consult the original page for diagrams and additional notes.

## Input

One JSON array containing the function arguments in the listed order. Arrays, matrices, strings, numbers, and null values use JSON syntax.

Function arguments:

- `piles`: integer[]
- `h`: integer

Return type: integer.

## Output

Print the function result as one compact JSON value. For in-place questions, print the resulting mutated value.

## Constraints

- 1 <= piles.length <= 10000
- piles.length <= h <= 10^9
- 1 <= piles[i] <= 10^9

## Tests

Sample cases match the public examples. Judge cases were generated for this repository from a reference solution and are not LeetCode's private judge data. JSON output must be compact and use the canonical order shown in the expected-output files.
