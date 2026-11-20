# Minimum Number of Coins to be Added

- **LeetCode:** [2952. Minimum Number of Coins to be Added](https://leetcode.com/problems/minimum-number-of-coins-to-be-added)
- **Difficulty:** Medium
- **Topics:** Array, Greedy, Sorting

## Problem

You are given coin values and a target. A value x is obtainable when some subsequence of the coins sums to x. Return the smallest number of extra coins, of any values you choose, that must be added so that every integer from 1 through target becomes obtainable.

This repository uses a JSON stdin/stdout adapter so the original function or data-structure task can run in the desktop arena. This short prompt excerpt is linked above; consult the original page for diagrams and additional notes.

## Input

One JSON array containing the function arguments in the listed order. Arrays, matrices, strings, numbers, and null values use JSON syntax.

Function arguments:

- `coins`: integer[]
- `target`: integer

Return type: integer.

## Output

Print the function result as one compact JSON value. For in-place questions, print the resulting mutated value.

## Constraints

- 1 <= target <= 10^5
- 1 <= coins.length <= 10^5
- 1 <= coins[i] <= target

## Tests

Sample cases match the public examples. Judge cases were generated for this repository from a reference solution and are not LeetCode's private judge data. JSON output must be compact and use the canonical order shown in the expected-output files.
