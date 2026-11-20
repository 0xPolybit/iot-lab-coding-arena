# Kth Smallest Element in a BST

- **LeetCode:** [230. Kth Smallest Element in a BST](https://leetcode.com/problems/kth-smallest-element-in-a-bst)
- **Difficulty:** Medium
- **Topics:** Tree, Depth-First Search, Binary Search Tree, Binary Tree

## Problem

Given the root of a binary search tree and a one-indexed rank k, return the k-th smallest node value in the tree. An in-order traversal of a BST visits values in ascending order, so the answer is the k-th value produced by that traversal. The traversal can stop as soon as the rank is reached. Tree nodes are given as a level-order JSON array with null marking a missing child.

This repository uses a JSON stdin/stdout adapter so the original function or data-structure task can run in the desktop arena. This short prompt excerpt is linked above; consult the original page for diagrams and additional notes.

## Input

One JSON array containing the function arguments in the listed order. Arrays, matrices, strings, numbers, and null values use JSON syntax.

Function arguments:

- `root`: TreeNode
- `k`: integer

Return type: integer.

## Output

Print the function result as one compact JSON value. For in-place questions, print the resulting mutated value.

## Constraints

- The tree has `n` nodes.
- `1 <= k <= n <= 10^4`
- `0 <= Node.val <= 10^4`
- All node values are distinct and the tree is a valid binary search tree.

## Tests

Sample cases match the public examples. Judge cases were generated for this repository from a reference solution and are not LeetCode's private judge data. JSON output must be compact and use the canonical order shown in the expected-output files.
