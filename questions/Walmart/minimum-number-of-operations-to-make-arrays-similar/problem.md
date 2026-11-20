# Minimum Number of Operations to Make Arrays Similar

- **LeetCode:** [2449. Minimum Number of Operations to Make Arrays Similar](https://leetcode.com/problems/minimum-number-of-operations-to-make-arrays-similar)
- **Difficulty:** Hard
- **Topics:** Array, Greedy, Sorting

## Problem

One operation adds 2 to one element of nums and subtracts 2 from another distinct element. The goal is to make the multiset of nums values equal to the multiset of target values. Return the minimum number of operations; the statement guarantees that the transformation is always possible.

This repository uses a JSON stdin/stdout adapter so the original function or data-structure task can run in the desktop arena. This short prompt excerpt is linked above; consult the original page for diagrams and additional notes.

## Input

One JSON array containing the function arguments in the listed order. Arrays, matrices, strings, numbers, and null values use JSON syntax.

Function arguments:

- `nums`: integer[]
- `target`: integer[]

Return type: integer.

## Output

Print the function result as one compact JSON value. For in-place questions, print the resulting mutated value.

## Constraints

- n == nums.length == target.length
- 1 <= n <= 10^5
- 1 <= nums[i], target[i] <= 10^6
- It is possible to make nums similar to target.

## Tests

Sample cases match the public examples. Judge cases were generated for this repository from a reference solution and are not LeetCode's private judge data. JSON output must be compact and use the canonical order shown in the expected-output files.
