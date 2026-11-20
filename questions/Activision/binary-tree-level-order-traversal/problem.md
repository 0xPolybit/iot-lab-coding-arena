# Binary Tree Level Order Traversal

- **LeetCode:** [102. Binary Tree Level Order Traversal](https://leetcode.com/problems/binary-tree-level-order-traversal)
- **Difficulty:** Medium
- **Topics:** Tree, Breadth-First Search, Binary Tree

## Problem

Given a binary tree, return its node values grouped by depth, from the root level downward and left to right within each level. The tree is encoded as a level-order array, using null for absent children.

This repository uses a JSON stdin/stdout adapter so the original function or data-structure task can run in the desktop arena. This short prompt excerpt is linked above; consult the original page for diagrams and additional notes.

## Input

One JSON array containing the function arguments in the listed order. Arrays, matrices, strings, numbers, and null values use JSON syntax.

Function arguments:

- `root`: TreeNode

Return type: integer[][].

## Output

Print the function result as one compact JSON value. For in-place questions, print the resulting mutated value.

## Constraints

- The tree contains between 0 and 2000 nodes.
- Every node value is between -1000 and 1000, inclusive.

## Tests

Sample cases match the public examples. Judge cases were generated for this repository from a reference solution and are not LeetCode's private judge data. JSON output must be compact and use the canonical order shown in the expected-output files.
