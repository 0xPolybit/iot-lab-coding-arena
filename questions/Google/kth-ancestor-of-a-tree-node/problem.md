# Kth Ancestor of a Tree Node

- **LeetCode:** [1483. Kth Ancestor of a Tree Node](https://leetcode.com/problems/kth-ancestor-of-a-tree-node)
- **Difficulty:** Hard
- **Topics:** Binary Search, Dynamic Programming, Bit Manipulation, Tree, Depth-First Search, Breadth-First Search, Design, Binary Lifting

## Problem

You are given a tree with n nodes numbered from 0 to n - 1 in the form of a parent array parent where…

This repository uses a JSON stdin/stdout adapter so the original function or data-structure task can run in the desktop arena. This short prompt excerpt is linked above; consult the original page for diagrams and additional notes.

## Input

One JSON object with operations and arguments arrays, in LeetCode's design-problem format.

Implement the operations for TreeAncestor using the methods below.

[
{
"params": [
{
"type": "integer",
"name": "node"
},
{
"type": "integer",
"name": "k"
}
],
"name": "getKthAncestor",
"return": {
"type": "integer"
}
}
]

## Output

Print a JSON array containing one result per operation; constructors and void methods produce `null`.

## Constraints

- 1 <= k <= n <= 5 * 10^4
- parent.length == n
- parent[0] == -1
- 0 <= parent[i] < n for all 0 < i < n
- 0 <= node < n
- There will be at most 5 * 10^4 queries.

## Tests

Sample inputs are adapted from the public examples. Remaining public examples are included as local judge fixtures; no private LeetCode judge data is copied. JSON output must be compact and use the canonical order shown in the expected-output files.
