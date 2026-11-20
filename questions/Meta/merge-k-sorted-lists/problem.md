# Merge k Sorted Lists

- **LeetCode:** [23. Merge k Sorted Lists](https://leetcode.com/problems/merge-k-sorted-lists)
- **Difficulty:** Hard
- **Topics:** Linked List, Divide and Conquer, Heap (Priority Queue), Merge Sort, Tournament Sort

## Problem

Merge all the input linked lists, each sorted in ascending order, into one ascending linked list. The adapter represents each input list and the returned list as a JSON array of integers.

This repository uses a JSON stdin/stdout adapter so the original function or data-structure task can run in the desktop arena. This short prompt excerpt is linked above; consult the original page for diagrams and additional notes.

## Input

One JSON array containing the function arguments in the listed order. Arrays, matrices, strings, numbers, and null values use JSON syntax.

Function arguments:

- `lists`: ListNode[]

Return type: ListNode.

## Output

Print the function result as one compact JSON value. For in-place questions, print the resulting mutated value.

## Constraints

- The number of lists is between 0 and 10^4.
- Each input list contains between 0 and 500 values.
- Each value is between -10^4 and 10^4.
- The total number of values across all lists is at most 10^4.

## Tests

Sample cases match the public examples. Judge cases were generated for this repository from a reference solution and are not LeetCode's private judge data. JSON output must be compact and use the canonical order shown in the expected-output files.
