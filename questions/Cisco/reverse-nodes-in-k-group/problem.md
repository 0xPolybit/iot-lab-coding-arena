# Reverse Nodes in k-Group

- **LeetCode:** [25. Reverse Nodes in k-Group](https://leetcode.com/problems/reverse-nodes-in-k-group)
- **Difficulty:** Hard
- **Topics:** Linked List, Recursion

## Problem

Reverse the nodes of a linked list in blocks of k. If the final block has fewer than k nodes, leave it unchanged. Return the modified list.

This repository uses a JSON stdin/stdout adapter so the original function or data-structure task can run in the desktop arena. This short prompt excerpt is linked above; consult the original page for diagrams and additional notes.

## Input

One JSON array containing the function arguments in the listed order. Arrays, matrices, strings, numbers, and null values use JSON syntax.

Function arguments:

- `head`: ListNode
- `k`: integer

Return type: ListNode.

## Output

Print the function result as one compact JSON value. For in-place questions, print the resulting mutated value.

## Constraints

- 1 <= number of nodes <= 5000
- 0 <= Node.val <= 1000
- 1 <= k <= number of nodes

## Tests

Sample cases match the public examples. Judge cases were generated for this repository from a reference solution and are not LeetCode's private judge data. JSON output must be compact and use the canonical order shown in the expected-output files.
