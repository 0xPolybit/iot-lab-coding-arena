# Range Sum of BST

- **LeetCode:** [938. Range Sum of BST](https://leetcode.com/problems/range-sum-of-bst)
- **Difficulty:** Easy
- **Topics:** Tree, Depth-First Search, Binary Search Tree, Binary Tree

## Problem

Given a binary search tree and inclusive lower and upper bounds, add the values of all nodes in that range. Use the search-tree ordering to avoid exploring branches that cannot contribute.

This repository uses a JSON stdin/stdout adapter so the original function or data-structure task can run in the desktop arena. This short prompt excerpt is linked above; consult the original page for diagrams and additional notes.

## Input

One JSON array containing the function arguments in the listed order. Arrays, matrices, strings, numbers, and null values use JSON syntax.

Function arguments:

- `root`: TreeNode
- `low`: integer
- `high`: integer

Return type: integer.

## Output

Print the function result as one compact JSON value. For in-place questions, print the resulting mutated value.

## Constraints

- The tree contains between 1 and 2 * 10^4 nodes.
- Node values, low, and high are between 1 and 10^5.
- low is no greater than high.
- All node values are unique.

## Tests

Sample cases match the public examples. Judge cases were generated for this repository from a reference solution and are not LeetCode's private judge data. JSON output must be compact and use the canonical order shown in the expected-output files.
