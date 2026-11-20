# Pascal's Triangle

- **LeetCode:** [118. Pascal's Triangle](https://leetcode.com/problems/pascals-triangle)
- **Difficulty:** Easy
- **Topics:** Array, Dynamic Programming

## Problem

Build the first numRows rows of Pascal's triangle. Each row starts and ends with 1, and every interior value is the sum of the two values directly above it in the previous row. Return the rows from top to bottom, each as an array.

This repository uses a JSON stdin/stdout adapter so the original function or data-structure task can run in the desktop arena. This short prompt excerpt is linked above; consult the original page for diagrams and additional notes.

## Input

One JSON array containing the function arguments in the listed order. Arrays, matrices, strings, numbers, and null values use JSON syntax.

Function arguments:

- `numRows`: integer

Return type: integer[][].

## Output

Print the function result as one compact JSON value. For in-place questions, print the resulting mutated value.

## Constraints

- 1 <= numRows <= 30

## Tests

Sample cases match the public examples. Judge cases were generated for this repository from a reference solution and are not LeetCode's private judge data. JSON output must be compact and use the canonical order shown in the expected-output files.
