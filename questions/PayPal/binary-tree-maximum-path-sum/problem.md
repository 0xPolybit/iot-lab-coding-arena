# Binary Tree Maximum Path Sum

- **LeetCode:** [124. Binary Tree Maximum Path Sum](https://leetcode.com/problems/binary-tree-maximum-path-sum)
- **Difficulty:** Hard
- **Topics:** Dynamic Programming, Tree, Depth-First Search, Binary Tree, DP on Trees

## Problem

A path visits a sequence of nodes joined by edges without repeating a node, and it does not have to pass through the root. Among all non-empty paths of the given binary tree, return the largest possible sum of node values. The tree is encoded in level order with null marking a missing node.

This repository uses a JSON stdin/stdout adapter so the original function or data-structure task can run in the desktop arena. This short prompt excerpt is linked above; consult the original page for diagrams and additional notes.

## Input

One JSON array containing the function arguments in the listed order. Arrays, matrices, strings, numbers, and null values use JSON syntax.

Function arguments:

- `root`: TreeNode

Return type: integer.

## Output

Print the function result as one compact JSON value. For in-place questions, print the resulting mutated value.

## Constraints

- The number of nodes in the tree is in the range [1, 3 * 10^4]
- -1000 <= Node.val <= 1000

## Tests

Sample cases match the public examples. Judge cases were generated for this repository from a reference solution and are not LeetCode's private judge data. JSON output must be compact and use the canonical order shown in the expected-output files.
