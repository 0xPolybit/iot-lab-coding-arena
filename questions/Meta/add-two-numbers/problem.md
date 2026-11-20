# Add Two Numbers

- **LeetCode:** [2. Add Two Numbers](https://leetcode.com/problems/add-two-numbers)
- **Difficulty:** Medium
- **Topics:** Linked List, Math, Recursion

## Problem

Two linked lists store non-negative integers in reverse digit order, with one digit per node. Add the represented values and return the sum in the same reverse-order list format.

This repository uses a JSON stdin/stdout adapter so the original function or data-structure task can run in the desktop arena. This short prompt excerpt is linked above; consult the original page for diagrams and additional notes.

## Input

One JSON array containing the function arguments in the listed order. Arrays, matrices, strings, numbers, and null values use JSON syntax.

Function arguments:

- `l1`: ListNode
- `l2`: ListNode

Return type: ListNode.

## Output

Print the function result as one compact JSON value. For in-place questions, print the resulting mutated value.

## Constraints

- Each list contains between 1 and 100 nodes.
- Every node value is a digit from 0 to 9.
- Neither input number has leading zeroes, except that zero itself is represented by a single zero node.

## Tests

Sample cases match the public examples. Judge cases were generated for this repository from a reference solution and are not LeetCode's private judge data. JSON output must be compact and use the canonical order shown in the expected-output files.
