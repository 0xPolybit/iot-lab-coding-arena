# Koko Eating Bananas

- **LeetCode:** [875. Koko Eating Bananas](https://leetcode.com/problems/koko-eating-bananas)
- **Difficulty:** Medium
- **Topics:** Array, Binary Search

## Problem

Koko has piles of bananas and h hours before the guards return. Each hour she chooses one pile and eats up to k bananas from it; when the pile holds fewer than k bananas she finishes it and stops eating for that hour. Return the smallest integer speed k that lets her clear every pile within h hours.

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

- 1 <= piles.length <= 10^4
- piles.length <= h <= 10^9
- 1 <= piles[i] <= 10^9

## Tests

Sample cases match the public examples. Judge cases were generated for this repository from a reference solution and are not LeetCode's private judge data. JSON output must be compact and use the canonical order shown in the expected-output files.
