# Search in Rotated Sorted Array

- **LeetCode:** [33. Search in Rotated Sorted Array](https://leetcode.com/problems/search-in-rotated-sorted-array)
- **Difficulty:** Medium
- **Topics:** Array, Binary Search

## Problem

An array of distinct integers was sorted in increasing order, then cut at some position and the two pieces were swapped. Find the index of a target value in this rotated array, or -1 when the value is absent. The search must exploit the structure rather than scan every entry.

This repository uses a JSON stdin/stdout adapter so the original function or data-structure task can run in the desktop arena. This short prompt excerpt is linked above; consult the original page for diagrams and additional notes.

## Input

One JSON array containing the function arguments in the listed order. Arrays, matrices, strings, numbers, and null values use JSON syntax.

Function arguments:

- `nums`: integer[]
- `target`: integer

Return type: integer.

## Output

Print the function result as one compact JSON value. For in-place questions, print the resulting mutated value.


## Constraints

- `1 <= nums.length <= 5000`
- `-10^4 <= nums[i], target <= 10^4`
- All values in `nums` are distinct.
- `nums` is a sorted array rotated at some pivot (possibly not rotated at all).

## Tests

Sample cases match the public examples. Judge cases were generated for this repository from a reference solution and are not LeetCode's private judge data. JSON output must be compact and use the canonical order shown in the expected-output files.
