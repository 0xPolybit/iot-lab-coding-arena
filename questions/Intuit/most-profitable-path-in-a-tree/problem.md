# Most Profitable Path in a Tree

- **LeetCode:** [2467. Most Profitable Path in a Tree](https://leetcode.com/problems/most-profitable-path-in-a-tree)
- **Difficulty:** Medium
- **Topics:** Array, Tree, Depth-First Search, Breadth-First Search, Graph Theory

## Problem

An undirected tree is rooted at node 0. Alice travels from node 0 down to a leaf while Bob travels from a given node back to node 0, both moving one edge per second and starting at the same time. Alice collects a node's reward if she arrives first, half of it when they arrive together, and nothing if Bob already passed through. Return the maximum total Alice can collect over every choice of leaf.

This repository uses a JSON stdin/stdout adapter so the original function or data-structure task can run in the desktop arena. This short prompt excerpt is linked above; consult the original page for diagrams and additional notes.

## Input

One JSON array containing the function arguments in the listed order. Arrays, matrices, strings, numbers, and null values use JSON syntax.

Function arguments:

- `edges`: integer[][]
- `bob`: integer
- `amount`: integer[]

Return type: integer.

## Output

Print the function result as one compact JSON value. For in-place questions, print the resulting mutated value.

## Constraints

- The tree has n nodes, where n equals the length of amount and also one more than the number of edges.
- n is between 2 and 10^5.
- Each edge connects two different node labels in the range 0 to n - 1, and the edges form a tree.
- Bob starts at a node other than 0.
- Every amount is even and lies between -10^4 and 10^4.

## Tests

Sample cases match the public examples. Judge cases were generated for this repository from a reference solution and are not LeetCode's private judge data. JSON output must be compact and use the canonical order shown in the expected-output files.
