# Coin Change

- **LeetCode:** [322. Coin Change](https://leetcode.com/problems/coin-change)
- **Difficulty:** Medium
- **Topics:** Array, Dynamic Programming, Breadth-First Search, Knapsack Problem, Complete Knapsack

## Problem

Given coin denominations and a target amount, return the fewest coins needed to make exactly that amount. Return -1 if no combination can make it; the same denomination may be used repeatedly.

This repository uses a JSON stdin/stdout adapter so the original function or data-structure task can run in the desktop arena. This short prompt excerpt is linked above; consult the original page for diagrams and additional notes.

## Input

One JSON array containing the function arguments in the listed order. Arrays, matrices, strings, numbers, and null values use JSON syntax.

Function arguments:

- `coins`: integer[]
- `amount`: integer

Return type: integer.

## Output

Print the function result as one compact JSON value. For in-place questions, print the resulting mutated value.

## Constraints

- There are between 1 and 12 coin denominations.
- Each denomination is between 1 and 2^31 - 1.
- The amount is between 0 and 10^4, inclusive.

## Tests

Sample cases match the public examples. Judge cases were generated for this repository from a reference solution and are not LeetCode's private judge data. JSON output must be compact and use the canonical order shown in the expected-output files.
