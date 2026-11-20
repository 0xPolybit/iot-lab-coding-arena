# Coin Change

- **LeetCode:** [322. Coin Change](https://leetcode.com/problems/coin-change)
- **Difficulty:** Medium
- **Topics:** Array, Dynamic Programming, Breadth-First Search, Knapsack Problem, Complete Knapsack

## Problem

You have an unlimited supply of coins with the given denominations and one target amount. Return the fewest coins that add up exactly to the amount, or -1 when the amount cannot be formed. Using amount zero needs no coins.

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

- 1 <= coins.length <= 12
- 1 <= coins[i] <= 2^31 - 1
- 0 <= amount <= 10^4

## Tests

Sample cases match the public examples. Judge cases were generated for this repository from a reference solution and are not LeetCode's private judge data. JSON output must be compact and use the canonical order shown in the expected-output files.
