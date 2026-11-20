# Longest Continuous Subarray With Absolute Diff Less Than or Equal to Limit

- **LeetCode:** [1438. Longest Continuous Subarray With Absolute Diff Less Than or Equal to Limit](https://leetcode.com/problems/longest-continuous-subarray-with-absolute-diff-less-than-or-equal-to-limit)
- **Difficulty:** Medium
- **Topics:** Array, Queue, Sliding Window, Heap (Priority Queue), Ordered Set, Monotonic Queue

## Problem

Given an array of integers and a limit, find the length of the longest non-empty contiguous subarray whose largest and smallest elements differ by at most the limit. The condition is equivalent to bounding the difference between the maximum and the minimum of the window. Two monotonic deques let a sliding window maintain both extremes in linear time.

This repository uses a JSON stdin/stdout adapter so the original function or data-structure task can run in the desktop arena. This short prompt excerpt is linked above; consult the original page for diagrams and additional notes.

## Input

One JSON array containing the function arguments in the listed order. Arrays, matrices, strings, numbers, and null values use JSON syntax.

Function arguments:

- `nums`: integer[]
- `limit`: integer

Return type: integer.

## Output

Print the function result as one compact JSON value. For in-place questions, print the resulting mutated value.

## Constraints

- `1 <= nums.length <= 10^5`
- `1 <= nums[i] <= 10^9`
- `0 <= limit <= 10^9`

## Tests

Sample cases match the public examples. Judge cases were generated for this repository from a reference solution and are not LeetCode's private judge data. JSON output must be compact and use the canonical order shown in the expected-output files.
