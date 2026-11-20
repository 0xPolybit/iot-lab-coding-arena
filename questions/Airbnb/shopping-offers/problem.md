# Shopping Offers

- **LeetCode:** [638. Shopping Offers](https://leetcode.com/problems/shopping-offers)
- **Difficulty:** Medium
- **Topics:** Array, Dynamic Programming, Backtracking, Bit Manipulation, Memoization, Bitmask, Knapsack Problem, Complete Knapsack

## Problem

A shop sells n kinds of items at unit prices and also offers bundles that pack several items together at a discount. Given how many of each item must be bought, return the lowest total cost. Bundles may be used any number of times, but the purchase may never include more of an item than required.

This repository uses a JSON stdin/stdout adapter so the original function or data-structure task can run in the desktop arena. This short prompt excerpt is linked above; consult the original page for diagrams and additional notes.

## Input

One JSON array containing the function arguments in the listed order. Arrays, matrices, strings, numbers, and null values use JSON syntax.

Function arguments:

- `price`: integer[]
- `special`: integer[][]
- `need`: integer[]

Return type: integer.

## Output

Print the function result as one compact JSON value. For in-place questions, print the resulting mutated value.

## Constraints

- 1 <= n <= 6
- 1 <= price[i] <= 100
- 1 <= special.length <= 100
- special[i].length == n + 1
- 0 <= special[i][j] <= 50 for j < n
- 1 <= special[i][n] <= 100
- 1 <= need[i] <= 6

## Tests

Sample cases match the public examples. Judge cases were generated for this repository from a reference solution and are not LeetCode's private judge data. JSON output must be compact and use the canonical order shown in the expected-output files.
