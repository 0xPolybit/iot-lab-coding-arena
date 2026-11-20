# Add Two Numbers

- **LeetCode:** [2. Add Two Numbers](https://leetcode.com/problems/add-two-numbers)
- **Difficulty:** Medium
- **Topics:** Linked List, Math, Recursion

## Problem

Two non-negative integers are stored as singly linked lists whose digits appear in reverse order. Add the two numbers and return the sum in the same reversed-digit list form. Neither input has a leading zero except for the number zero itself.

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

- The number of nodes in each list is in the range 1 to 100.
- 0 <= Node.val <= 9
- Each list represents a number without leading zeros, except for zero.

## Tests

Sample cases match the public examples. Judge cases were generated for this repository from a reference solution and are not LeetCode's private judge data. JSON output must be compact and use the canonical order shown in the expected-output files.
