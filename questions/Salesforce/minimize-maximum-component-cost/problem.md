# Minimize Maximum Component Cost

- **LeetCode:** [3613. Minimize Maximum Component Cost](https://leetcode.com/problems/minimize-maximum-component-cost)
- **Difficulty:** Medium
- **Topics:** Binary Search, Union-Find, Graph Theory, Sorting

## Problem

Remove edges from the connected weighted graph so it has at most k connected components. The cost of a component is its heaviest remaining edge (zero for an isolated vertex); minimize the largest component cost.

This repository uses a JSON stdin/stdout adapter so the original function or data-structure task can run in the desktop arena. This short prompt excerpt is linked above; consult the original page for diagrams and additional notes.

## Input

One JSON array containing the function arguments in the listed order. Arrays, matrices, strings, numbers, and null values use JSON syntax.

Function arguments:

- `n`: integer
- `edges`: integer[][]
- `k`: integer

Return type: integer.

## Output

Print the function result as one compact JSON value.

## Constraints

- 1 <= n <= 5 * 10^4
- 0 <= edges.length <= 10^5
- Each edge is [u, v, w], with distinct endpoints in [0, n - 1] and 1 <= w <= 10^6.
- 1 <= k <= n
- The input graph is connected.

## Tests

Sample cases match the public examples. Judge cases were generated for this repository from a reference solution and are not LeetCode's private judge data. JSON output must be compact and use the canonical order shown in the expected-output files.
