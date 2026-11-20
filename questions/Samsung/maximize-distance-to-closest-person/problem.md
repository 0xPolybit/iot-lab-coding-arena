# Maximize Distance to Closest Person

- **LeetCode:** [849. Maximize Distance to Closest Person](https://leetcode.com/problems/maximize-distance-to-closest-person)
- **Difficulty:** Medium
- **Topics:** Array

## Problem

A row of seats is given as an array where 1 marks an occupied seat and 0 marks an empty one. At least one seat is occupied and at least one is empty. Choose an empty seat for Alex so that the distance to the nearest occupied seat is as large as possible, and return that distance.

This repository uses a JSON stdin/stdout adapter so the original function or data-structure task can run in the desktop arena. This short prompt excerpt is linked above; consult the original page for diagrams and additional notes.

## Input

One JSON array containing the function arguments in the listed order. Arrays, matrices, strings, numbers, and null values use JSON syntax.

Function arguments:

- `seats`: integer[]

Return type: integer.

## Output

Print the function result as one compact JSON value. For in-place questions, print the resulting mutated value.

## Constraints

- 2 <= seats.length <= 2 * 10^4
- seats[i] is 0 or 1.
- At least one seat is empty.
- At least one seat is occupied.

## Tests

Sample cases match the public examples. Judge cases were generated for this repository from a reference solution and are not LeetCode's private judge data. JSON output must be compact and use the canonical order shown in the expected-output files.
