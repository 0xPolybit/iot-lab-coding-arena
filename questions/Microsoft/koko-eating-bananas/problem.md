# Koko Eating Bananas

- **LeetCode:** [875. Koko Eating Bananas](https://leetcode.com/problems/koko-eating-bananas)
- **Difficulty:** Medium
- **Topics:** Array, Binary Search

## Problem

Choose a positive integer eating speed and let each pile take its own whole number of hours. Return the smallest speed that finishes all piles within h hours.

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

- There are between 1 and 10^4 piles.
- The hour limit h is at least the number of piles and at most 10^9.
- Each pile contains between 1 and 10^9 bananas.

## Tests

Sample cases match the public examples. Judge cases were generated for this repository from a reference solution and are not LeetCode's private judge data. JSON output must be compact and use the canonical order shown in the expected-output files.
