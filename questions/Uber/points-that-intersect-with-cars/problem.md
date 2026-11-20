# Points That Intersect With Cars

- **LeetCode:** [2848. Points That Intersect With Cars](https://leetcode.com/problems/points-that-intersect-with-cars)
- **Difficulty:** Easy
- **Topics:** Array, Hash Table, Prefix Sum

## Problem

Each entry in a 2D array describes the inclusive range of integer points occupied by one parked car. Count how many distinct integer points on the number line are covered by at least one car. Sorting the ranges and merging overlaps gives the answer in one sweep.

This repository uses a JSON stdin/stdout adapter so the original function or data-structure task can run in the desktop arena. This short prompt excerpt is linked above; consult the original page for diagrams and additional notes.

## Input

One JSON array containing the function arguments in the listed order. Arrays, matrices, strings, numbers, and null values use JSON syntax.

Function arguments:

- `nums`: integer[][]

Return type: integer.

## Output

Print the function result as one compact JSON value. For in-place questions, print the resulting mutated value.

## Constraints

- `1 <= nums.length <= 100`
- `nums[i].length == 2`
- `1 <= start_i <= end_i <= 100`

## Tests

Sample cases match the public examples. Judge cases were generated for this repository from a reference solution and are not LeetCode's private judge data. JSON output must be compact and use the canonical order shown in the expected-output files.
