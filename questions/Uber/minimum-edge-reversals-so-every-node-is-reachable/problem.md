# Minimum Edge Reversals So Every Node Is Reachable

- **LeetCode:** [2858. Minimum Edge Reversals So Every Node Is Reachable](https://leetcode.com/problems/minimum-edge-reversals-so-every-node-is-reachable)
- **Difficulty:** Hard
- **Topics:** Dynamic Programming, Depth-First Search, Breadth-First Search, Graph Theory

## Problem

A directed graph on n nodes becomes a tree when its edges are treated as undirected. For every starting node, compute the smallest number of edge reversals needed to make every other node reachable from it. Root the tree once at node 0 to count the edges already pointing toward the root, then reroot the tree with a single addition or subtraction per edge.

This repository uses a JSON stdin/stdout adapter so the original function or data-structure task can run in the desktop arena. This short prompt excerpt is linked above; consult the original page for diagrams and additional notes.

## Input

One JSON array containing the function arguments in the listed order. Arrays, matrices, strings, numbers, and null values use JSON syntax.

Function arguments:

- `n`: integer
- `edges`: integer[][]

Return type: integer[].

## Output

Print the function result as one compact JSON value. For in-place questions, print the resulting mutated value.

## Constraints

- `2 <= n <= 10^5`
- `edges.length == n - 1`
- `edges[i].length == 2`
- `0 <= u_i, v_i < n` and `u_i != v_i`
- If the edges were bi-directional, the graph would be a tree.

## Tests

Sample cases match the public examples. Judge cases were generated for this repository from a reference solution and are not LeetCode's private judge data. JSON output must be compact and use the canonical order shown in the expected-output files.
