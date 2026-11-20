# Paint House

- **LeetCode:** [256. Paint House](https://leetcode.com/problems/paint-house)
- **Difficulty:** Medium
- **Topics:** Array, Dynamic Programming

## Problem

A row of houses must be painted using three colours, and neighbouring houses may not share a colour. For every house the cost of each of the three colours is given. Compute the cheapest total cost of painting all houses under the adjacency rule.

This repository uses a JSON stdin/stdout adapter so the original function or data-structure task can run in the desktop arena. This short prompt excerpt is linked above; consult the original page for diagrams and additional notes.

## Input

One JSON array containing the function arguments in the listed order. Arrays, matrices, strings, numbers, and null values use JSON syntax.

Function arguments:

- `costs`: integer[][]

Return type: integer.

## Output

Print the function result as one compact JSON value. For in-place questions, print the resulting mutated value.

## Constraints

- 1 <= costs.length <= 100
- costs[i].length == 3
- 0 <= costs[i][j] <= 20

## Tests

Sample cases match the public examples. Judge cases were generated for this repository from a reference solution and are not LeetCode's private judge data. JSON output must be compact and use the canonical order shown in the expected-output files.
