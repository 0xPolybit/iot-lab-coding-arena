# Add Two Numbers

- **LeetCode:** [2. Add Two Numbers](https://leetcode.com/problems/add-two-numbers)
- **Difficulty:** Medium
- **Topics:** Linked List, Math, Recursion

## Problem

Two non-negative integers are stored as linked lists of decimal digits in reverse order, so the head of each list is the ones digit. Add the two numbers and return the sum in the same representation. Neither input has leading zeros except for the number zero itself.

This repository uses a JSON stdin/stdout adapter so the original function or data-structure task can run in the desktop arena. This short prompt excerpt is linked above; consult the original page for diagrams and additional notes.

## Input

One JSON array containing the function arguments in the listed order. Arrays, matrices, strings, numbers, and null values use JSON syntax.

ListNode values are given as JSON arrays of integers, head first.

Function arguments:

- `l1`: ListNode
- `l2`: ListNode

Return type: ListNode.

## Output

Print the function result as one compact JSON value. For in-place questions, print the resulting mutated value.

## Constraints

- 1 <= number of nodes in each list <= 100
- 0 <= Node.val <= 9
- the numbers have no leading zeros except for 0 itself

## Tests

Sample cases match the public examples. Judge cases were generated for this repository from a reference solution and are not LeetCode's private judge data. JSON output must be compact and use the canonical order shown in the expected-output files.
