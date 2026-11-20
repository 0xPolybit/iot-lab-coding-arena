# Lowest Common Ancestor of a Binary Tree

- **LeetCode:** [236. Lowest Common Ancestor of a Binary Tree](https://leetcode.com/problems/lowest-common-ancestor-of-a-binary-tree)
- **Difficulty:** Medium
- **Topics:** Tree, Depth-First Search, Binary Tree, Binary Lifting, Lowest Common Ancestor

## Problem

In a binary tree with unique values, find the lowest node that is an ancestor of both target nodes. A node is allowed to be an ancestor of itself; p and q are supplied as node values.

This repository uses a JSON stdin/stdout adapter so the original function or data-structure task can run in the desktop arena. This short prompt excerpt is linked above; consult the original page for diagrams and additional notes.

## Input

One JSON array containing the function arguments in the listed order. Arrays, matrices, strings, numbers, and null values use JSON syntax.

Function arguments:

- `root`: TreeNode
- `p`: integer
- `q`: integer

Return type: integer.

## Output

Print the function result as one compact JSON value. For in-place questions, print the resulting mutated value.

## Constraints

- The tree contains between 2 and 10^5 nodes.
- Each node value is between -10^9 and 10^9, and all values are unique.
- p and q are distinct values that both occur in the tree.

## Tests

Sample cases match the public examples. Judge cases were generated for this repository from a reference solution and are not LeetCode's private judge data. JSON output must be compact and use the canonical order shown in the expected-output files.
