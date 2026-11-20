# Sum Root to Leaf Numbers

- **LeetCode:** [129. Sum Root to Leaf Numbers](https://leetcode.com/problems/sum-root-to-leaf-numbers)
- **Difficulty:** Medium
- **Topics:** Tree, Depth-First Search, Binary Tree

## Problem

Each root-to-leaf path forms a decimal number by reading node values from top to bottom. Add the numbers represented by all leaf paths and return the sum.

This repository uses a JSON stdin/stdout adapter so the original function or data-structure task can run in the desktop arena. This short prompt excerpt is linked above; consult the original page for diagrams and additional notes.

## Input

One JSON array containing the function arguments in the listed order. Arrays, matrices, strings, numbers, and null values use JSON syntax.

Function arguments:

- `root`: TreeNode

Return type: integer.

## Output

Print the function result as one compact JSON value. For in-place questions, print the resulting mutated value.

## Constraints

- The tree contains between 1 and 1000 nodes.
- Each node value is a digit from 0 to 9.
- The tree depth is at most 10.

## Tests

Sample cases match the public examples. Judge cases were generated for this repository from a reference solution and are not LeetCode's private judge data. JSON output must be compact and use the canonical order shown in the expected-output files.
