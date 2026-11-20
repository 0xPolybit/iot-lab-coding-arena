# Top K Frequent Elements

- **LeetCode:** [347. Top K Frequent Elements](https://leetcode.com/problems/top-k-frequent-elements)
- **Difficulty:** Medium
- **Topics:** Array, Hash Table, Divide and Conquer, Sorting, Heap (Priority Queue), Bucket Sort, Counting, Quickselect

## Problem

Select the k values that occur most often in the array. Return them ordered by decreasing frequency, breaking any frequency tie by increasing numeric value for a canonical result.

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

- The array length is between 1 and 10^5.
- Each value is between -10^4 and 10^4.
- k is between 1 and the number of distinct values.
- The set of k most frequent values is unique.

## Tests

Sample cases match the public examples. Judge cases were generated for this repository from a reference solution and are not LeetCode's private judge data. JSON output must be compact and use the canonical order shown in the expected-output files.
