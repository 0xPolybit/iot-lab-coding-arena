# Destroy Sequential Targets

- **LeetCode:** [2453. Destroy Sequential Targets](https://leetcode.com/problems/destroy-sequential-targets)
- **Difficulty:** Medium
- **Topics:** Array, Hash Table, Counting

## Problem

Seeding a machine with a value x destroys every target y in the array that can be written as x + c * space for a non-negative integer c. Find the smallest seed taken from the array that destroys the maximum possible number of targets.

This repository uses a JSON stdin/stdout adapter so the original function or data-structure task can run in the desktop arena. This short prompt excerpt is linked above; consult the original page for diagrams and additional notes.

## Input

One JSON array containing the function arguments in the listed order. Arrays, matrices, strings, numbers, and null values use JSON syntax.

Function arguments:

- `nums`: integer[]
- `space`: integer

Return type: integer.

## Output

Print the function result as one compact JSON value. For in-place questions, print the resulting mutated value.

## Constraints

- The array has between 1 and 10^5 positive elements.
- Each element is between 1 and 10^9.
- space is between 1 and 10^9.

## Tests

Sample cases match the public examples. Judge cases were generated for this repository from a reference solution and are not LeetCode's private judge data. JSON output must be compact and use the canonical order shown in the expected-output files.
