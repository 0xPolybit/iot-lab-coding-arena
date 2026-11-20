# Merge k Sorted Lists

- **LeetCode:** [23. Merge k Sorted Lists](https://leetcode.com/problems/merge-k-sorted-lists)
- **Difficulty:** Hard
- **Topics:** Linked List, Divide and Conquer, Heap (Priority Queue), Merge Sort, Tournament Sort

## Problem

Merge an array of linked lists already sorted in ascending order. Return one linked list containing every value in ascending order.

This repository uses a JSON stdin/stdout adapter so the original function or data-structure task can run in the desktop arena. This short prompt excerpt is linked above; consult the original page for diagrams and additional notes.

## Input

One JSON array containing the function arguments in the listed order. Arrays, matrices, strings, numbers, and null values use JSON syntax.

Function arguments:

- `lists`: ListNode[]

Return type: ListNode

## Output

Print the function result as one compact JSON value. For in-place questions, print the resulting mutated value.

## Constraints

- There are 0 to 10^4 lists.
- Each list has at most 500 nodes, and all lists together have at most 10^4 nodes.
- Node values are between -10^4 and 10^4.
- Every input list is sorted in ascending order.

## Tests

Sample cases match the public examples. Judge cases were generated for this repository from a reference solution and are not LeetCode's private judge data. JSON output must be compact and use the canonical order shown in the expected-output files.
