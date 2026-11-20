# Gas Station

- **LeetCode:** [134. Gas Station](https://leetcode.com/problems/gas-station)
- **Difficulty:** Medium
- **Topics:** Array, Greedy

## Problem

There are n gas stations on a circular route. At station i you receive gas[i] fuel and must spend cost[i] fuel to drive to the next station. Starting with an empty tank, return the index of the station from which one full clockwise lap is possible, or -1 if no such station exists. Whenever a solution exists, it is unique.

This repository uses a JSON stdin/stdout adapter so the original function or data-structure task can run in the desktop arena. This short prompt excerpt is linked above; consult the original page for diagrams and additional notes.

## Input

One JSON array containing the function arguments in the listed order. Arrays, matrices, strings, numbers, and null values use JSON syntax.

Function arguments:

- `gas`: integer[]
- `cost`: integer[]

Return type: integer.

## Output

Print the function result as one compact JSON value. For in-place questions, print the resulting mutated value.

## Constraints

- n == gas.length == cost.length
- 1 <= n <= 10^5
- 0 <= gas[i], cost[i] <= 10^4
- The input is generated such that the answer is unique

## Tests

Sample cases match the public examples. Judge cases were generated for this repository from a reference solution and are not LeetCode's private judge data. JSON output must be compact and use the canonical order shown in the expected-output files.
