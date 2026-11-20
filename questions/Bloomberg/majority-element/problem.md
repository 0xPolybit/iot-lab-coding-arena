# Majority Element

- **LeetCode:** [169. Majority Element](https://leetcode.com/problems/majority-element)
- **Difficulty:** Easy
- **Topics:** Array, Hash Table, Divide and Conquer, Sorting, Counting, Boyer-Moore Majority Vote Algorithm

## Problem

A list of integers has one value that occurs more than half of the time. Identify and return that value. The majority value is guaranteed to exist, so the array is always non-empty.

This repository uses a JSON stdin/stdout adapter so the original function or data-structure task can run in the desktop arena. This short prompt excerpt is linked above; consult the original page for diagrams and additional notes.

## Input

One JSON array containing the function arguments in the listed order. Arrays, matrices, strings, numbers, and null values use JSON syntax.

Function arguments:

- `nums`: integer[]

Return type: integer.

## Output

Print the function result as one compact JSON value. For in-place questions, print the resulting mutated value.


## Constraints

- `1 <= nums.length <= 5 * 10^4`
- `-10^9 <= nums[i] <= 10^9`
- One value appears more than `nums.length / 2` times.

## Tests

Sample cases match the public examples. Judge cases were generated for this repository from a reference solution and are not LeetCode's private judge data. JSON output must be compact and use the canonical order shown in the expected-output files.
