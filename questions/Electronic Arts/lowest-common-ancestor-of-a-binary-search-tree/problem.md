# Lowest Common Ancestor of a Binary Search Tree

- **LeetCode:** [235. Lowest Common Ancestor of a Binary Search Tree](https://leetcode.com/problems/lowest-common-ancestor-of-a-binary-search-tree)
- **Difficulty:** Medium
- **Topics:** Tree, Depth-First Search, Binary Search Tree, Binary Tree

## Problem

A binary search tree and two distinct node values are given. Find the lowest node that has both values in its subtree, where a node counts as a descendant of itself, and report that node's value as an integer.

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

- 2 <= number of nodes <= 10^5
- -10^9 <= Node.val <= 10^9
- All node values are unique.
- p and q are distinct and both exist in the tree.

## Tests

Sample cases match the public examples. Judge cases were generated for this repository from a reference solution and are not LeetCode's private judge data. JSON output must be compact and use the canonical order shown in the expected-output files.
