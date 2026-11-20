# Product of Array Except Self

- **LeetCode:** [238. Product of Array Except Self](https://leetcode.com/problems/product-of-array-except-self)
- **Difficulty:** Medium
- **Topics:** Array, Prefix Sum

## Problem

For each index i, compute the product of every array element other than nums[i]. Division cannot be used, so the intended solution combines prefix and suffix products in linear time. Return the answers in the original index order.

This repository uses a JSON stdin/stdout adapter so the original function or data-structure task can run in the desktop arena. This short prompt excerpt is linked above; consult the original page for diagrams and additional notes.

## Input

One JSON array containing the function arguments in the listed order. Arrays, matrices, strings, numbers, and null values use JSON syntax.

Function arguments:

- `nums`: integer[]

Return type: integer[].

## Output

Print the function result as one compact JSON value. For in-place questions, print the resulting mutated value.

## Constraints

- 2 <= nums.length <= 10^5
- -30 <= nums[i] <= 30
- Every answer value fits in a 32-bit signed integer

## Tests

Sample cases match the public examples. Judge cases were generated for this repository from a reference solution and are not LeetCode's private judge data. JSON output must be compact and use the canonical order shown in the expected-output files.
