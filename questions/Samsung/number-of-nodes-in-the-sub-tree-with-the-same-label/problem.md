# Number of Nodes in the Sub-Tree With the Same Label

- **LeetCode:** [1519. Number of Nodes in the Sub-Tree With the Same Label](https://leetcode.com/problems/number-of-nodes-in-the-sub-tree-with-the-same-label)
- **Difficulty:** Medium
- **Topics:** Hash Table, Tree, Depth-First Search, Breadth-First Search, Counting, DP on Trees

## Problem

You are given a tree with n nodes numbered 0 through n-1, rooted at node 0, plus a lowercase label for every node. For each node, count how many nodes in its own subtree carry the same label as that node. Return the counts in node-number order.

This repository uses a JSON stdin/stdout adapter so the original function or data-structure task can run in the desktop arena. This short prompt excerpt is linked above; consult the original page for diagrams and additional notes.

## Input

One JSON array containing the function arguments in the listed order. Arrays, matrices, strings, numbers, and null values use JSON syntax.

Function arguments:

- `n`: integer
- `edges`: integer[][]
- `labels`: string

Return type: integer[].

## Output

Print the function result as one compact JSON value. For in-place questions, print the resulting mutated value.

## Constraints

- 1 <= n <= 10^5
- edges.length == n - 1
- edges[i].length == 2
- 0 <= a_i, b_i < n
- a_i != b_i
- labels.length == n
- labels consists of lowercase English letters.

## Tests

Sample cases match the public examples. Judge cases were generated for this repository from a reference solution and are not LeetCode's private judge data. JSON output must be compact and use the canonical order shown in the expected-output files.
