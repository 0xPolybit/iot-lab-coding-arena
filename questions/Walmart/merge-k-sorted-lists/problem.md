# Merge k Sorted Lists

- **LeetCode:** [23. Merge k Sorted Lists](https://leetcode.com/problems/merge-k-sorted-lists)
- **Difficulty:** Hard
- **Topics:** Linked List, Divide and Conquer, Heap (Priority Queue), Merge Sort, Tournament Sort

## Problem

Given k singly linked lists whose values are sorted in ascending order, merge them into one sorted linked list and return its head. Lists may be empty, and the merged result must contain every node exactly once in non-decreasing order.

This repository uses a JSON stdin/stdout adapter so the original function or data-structure task can run in the desktop arena. This short prompt excerpt is linked above; consult the original page for diagrams and additional notes.

## Input

One JSON array containing the function arguments in the listed order. Arrays, matrices, strings, numbers, and null values use JSON syntax.

Function arguments:

- `lists`: ListNode[]

Return type: ListNode.

## Output

Print the function result as one compact JSON value. For in-place questions, print the resulting mutated value.

## Constraints

- 0 <= k <= 10^4
- 0 <= lists[i].length <= 500
- -10^4 <= lists[i][j] <= 10^4
- Each lists[i] is sorted in ascending order.
- The total number of nodes across all lists is at most 10^4.

## Tests

Sample cases match the public examples. Judge cases were generated for this repository from a reference solution and are not LeetCode's private judge data. JSON output must be compact and use the canonical order shown in the expected-output files.
