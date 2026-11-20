# Find the Winner of the Circular Game

- **LeetCode:** [1823. Find the Winner of the Circular Game](https://leetcode.com/problems/find-the-winner-of-the-circular-game)
- **Difficulty:** Medium
- **Topics:** Array, Math, Recursion, Queue, Simulation

## Problem

There are n friends numbered 1 through n sitting in a circle, and the counting starts at friend 1. On each turn, count k friends around the circle, including the one you start from, and remove the friend you land on; counting then resumes at the next remaining friend. Repeat until one friend is left and return that friend's number.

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

- 1 <= k <= n <= 500

## Tests

Sample cases match the public examples. Judge cases were generated for this repository from a reference solution and are not LeetCode's private judge data. JSON output must be compact and use the canonical order shown in the expected-output files.
