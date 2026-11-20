# Merge k Sorted Lists

- **LeetCode:** [23. Merge k Sorted Lists](https://leetcode.com/problems/merge-k-sorted-lists)
- **Difficulty:** Hard
- **Topics:** Linked List, Divide and Conquer, Heap (Priority Queue), Merge Sort, Tournament Sort

## Problem

You receive an array of sorted singly linked lists, each given here as a plain array of values. Combine all of them into a single sorted list and return its head. The array may be empty or contain empty lists, and the merged output must preserve duplicate values.

This repository uses a JSON stdin/stdout adapter so the original function or data-structure task can run in the desktop arena. This short prompt excerpt is linked above; consult the original page for diagrams and additional notes.

## Input

One JSON array containing the function arguments in the listed order. Arrays, matrices, strings, numbers, and null values use JSON syntax.

Function arguments:

- `lists`: ListNode[]

Return type: ListNode.

## Output

Print the function result as one compact JSON value. For in-place questions, print the resulting mutated value.


## Constraints

- `0 <= k <= 10^4`
- `0 <= total number of nodes <= 10^4`
- `-10^4 <= Node.val <= 10^4`
- Every input list is sorted in non-decreasing order.

## Tests

Sample cases match the public examples. Judge cases were generated for this repository from a reference solution and are not LeetCode's private judge data. JSON output must be compact and use the canonical order shown in the expected-output files.
