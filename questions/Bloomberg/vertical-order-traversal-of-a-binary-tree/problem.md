# Vertical Order Traversal of a Binary Tree

- **LeetCode:** [987. Vertical Order Traversal of a Binary Tree](https://leetcode.com/problems/vertical-order-traversal-of-a-binary-tree)
- **Difficulty:** Hard
- **Topics:** Hash Table, Tree, Depth-First Search, Breadth-First Search, Sorting, Binary Tree

## Problem

Group the nodes of a binary tree by vertical column, using column 0 for the root, -1 for its left child and +1 for its right child, continuing the same way deeper in the tree. Read columns from leftmost to rightmost, and inside one column read nodes from the smallest row to the largest. When two nodes share both a column and a row, order them by value.

This repository uses a JSON stdin/stdout adapter so the original function or data-structure task can run in the desktop arena. This short prompt excerpt is linked above; consult the original page for diagrams and additional notes.

## Input

One JSON array containing the function arguments in the listed order. Arrays, matrices, strings, numbers, and null values use JSON syntax.

Function arguments:

- `root`: TreeNode

Return type: integer[][].

## Output

Print the function result as one compact JSON value. For in-place questions, print the resulting mutated value.

Columns are printed left to right, and ties inside a column are broken by row then value.

## Constraints

- `1 <= number of nodes <= 1000`
- `0 <= Node.val <= 1000`
- The tree is given as level-order JSON with `null` for missing children.

## Tests

Sample cases match the public examples. Judge cases were generated for this repository from a reference solution and are not LeetCode's private judge data. JSON output must be compact and use the canonical order shown in the expected-output files.
