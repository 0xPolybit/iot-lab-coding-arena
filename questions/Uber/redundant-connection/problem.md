# Redundant Connection

- **LeetCode:** [684. Redundant Connection](https://leetcode.com/problems/redundant-connection)
- **Difficulty:** Medium
- **Topics:** Depth-First Search, Breadth-First Search, Union-Find, Graph Theory
- **Method:** `findRedundantConnection`

## Problem

A tree with n nodes labelled from 1 to n has n - 1 edges and no cycles. Here an extra edge, joining two nodes that were not already adjacent, has been added to such a tree, so the graph has n edges in total. Given the list edges, return one edge whose removal leaves a tree. When several edges qualify, return the one that appears last in edges.

This repository uses a JSON stdin/stdout adapter so the original function or data-structure task can run in the desktop arena. This short prompt excerpt is linked above; consult the original page for diagrams and additional notes.

## Input

One JSON array containing the function arguments in the listed order. Arrays, matrices, strings, numbers, and null values use JSON syntax.

Function arguments:

- `edges`: integer[][]

Return type: integer[].

## Output

Print the function result as one compact JSON value. For in-place questions, print the resulting mutated value.

## Constraints

- n == edges.length
- 3 <= n <= 1000
- edges[i].length == 2
- 1 <= a_i < b_i <= edges.length, where edges[i] = [a_i, b_i]
- No edge appears twice, and the graph is connected.

## Tests

Sample cases match the public examples. Judge cases were generated for this repository from a reference solution and are not LeetCode's private judge data. JSON output must be compact and use the canonical order shown in the expected-output files.
