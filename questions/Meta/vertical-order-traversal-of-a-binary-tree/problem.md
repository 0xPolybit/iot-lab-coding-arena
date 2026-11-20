# Vertical Order Traversal of a Binary Tree

- **LeetCode:** [987. Vertical Order Traversal of a Binary Tree](https://leetcode.com/problems/vertical-order-traversal-of-a-binary-tree)
- **Difficulty:** Hard
- **Topics:** Hash Table, Tree, Depth-First Search, Breadth-First Search, Sorting, Binary Tree

## Problem

Place the root at row and column zero, with each left or right child one row lower and one column to its left or right. Return columns from left to right; sort nodes within a column by row, then by value when both coordinates match.

This repository uses a JSON stdin/stdout adapter so the original function or data-structure task can run in the desktop arena. This short prompt excerpt is linked above; consult the original page for diagrams and additional notes.

## Input

One JSON array containing the function arguments in the listed order. Arrays, matrices, strings, numbers, and null values use JSON syntax.

Function arguments:

- `root`: TreeNode

Return type: integer[][].

## Output

Print the function result as one compact JSON value. For in-place questions, print the resulting mutated value.

## Constraints

- The tree contains between 1 and 1000 nodes.
- Each node value is between 0 and 1000.

## Tests

Sample cases match the public examples. Judge cases were generated for this repository from a reference solution and are not LeetCode's private judge data. JSON output must be compact and use the canonical order shown in the expected-output files.
