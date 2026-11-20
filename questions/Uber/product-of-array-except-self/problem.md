# Product of Array Except Self

- **LeetCode:** [238. Product of Array Except Self](https://leetcode.com/problems/product-of-array-except-self)
- **Difficulty:** Medium
- **Topics:** Array, Prefix Sum

## Problem

Return an array where position i holds the product of every element of the input except nums[i]. Division cannot be used and the answer must be produced in linear time. A forward pass stores prefix products and a backward pass multiplies in the suffix products.

This repository uses a JSON stdin/stdout adapter so the original function or data-structure task can run in the desktop arena. This short prompt excerpt is linked above; consult the original page for diagrams and additional notes.

## Input

One JSON array containing the function arguments in the listed order. Arrays, matrices, strings, numbers, and null values use JSON syntax.

Function arguments:

- `nums`: integer[]

Return type: integer[].

## Output

Print the function result as one compact JSON value. For in-place questions, print the resulting mutated value.

## Constraints

- `2 <= nums.length <= 10^5`
- `-30 <= nums[i] <= 30`
- The product of any prefix or suffix of `nums` fits in a 32-bit integer.
- The answer must not use division.

## Tests

Sample cases match the public examples. Judge cases were generated for this repository from a reference solution and are not LeetCode's private judge data. JSON output must be compact and use the canonical order shown in the expected-output files.
