# Permutations

- **LeetCode:** [46. Permutations](https://leetcode.com/problems/permutations)
- **Difficulty:** Medium
- **Topics:** Array, Backtracking

## Problem

Return every ordering of the distinct integers. For canonical output, visit choices in the same order as they appear in the input and emit each completed ordering before backtracking.

This repository uses a JSON stdin/stdout adapter so the original function or data-structure task can run in the desktop arena. This short prompt excerpt is linked above; consult the original page for diagrams and additional notes.

## Input

One JSON array containing the function arguments in the listed order. Arrays, matrices, strings, numbers, and null values use JSON syntax.

Function arguments:

- `nums`: integer[]

Return type: integer[][].

## Output

Print the function result as one compact JSON value. For in-place questions, print the resulting mutated value.

## Constraints

- The array contains between 1 and 6 values.
- Each value is between -10 and 10, inclusive.
- All values are unique.

## Tests

Sample cases match the public examples. Judge cases were generated for this repository from a reference solution and are not LeetCode's private judge data. JSON output must be compact and use the canonical order shown in the expected-output files.
