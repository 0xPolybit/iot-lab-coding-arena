# Sliding Window Maximum

- **LeetCode:** [239. Sliding Window Maximum](https://leetcode.com/problems/sliding-window-maximum)
- **Difficulty:** Hard
- **Topics:** Array, Queue, Sliding Window, Heap (Priority Queue), Monotonic Queue, Range Minimum/Maximum Query

## Problem

For each contiguous window of length k, return the largest value in that window, in the order the windows appear.

This repository uses a JSON stdin/stdout adapter so the original function or data-structure task can run in the desktop arena. This short prompt excerpt is linked above; consult the original page for diagrams and additional notes.

## Input

One JSON array containing the function arguments in the listed order. Arrays, matrices, strings, numbers, and null values use JSON syntax.

Function arguments:

- `nums`: integer[]
- `k`: integer

Return type: integer[].

## Output

Print the function result as one compact JSON value. For in-place questions, print the resulting mutated value.

## Constraints

- The array contains between 1 and 10^5 values.
- Each value is between -10^4 and 10^4, inclusive.
- k is between 1 and the array length, inclusive.

## Tests

Sample cases match the public examples. Judge cases were generated for this repository from a reference solution and are not LeetCode's private judge data. JSON output must be compact and use the canonical order shown in the expected-output files.
