# Largest Rectangle in Histogram

- **LeetCode:** [84. Largest Rectangle in Histogram](https://leetcode.com/problems/largest-rectangle-in-histogram)
- **Difficulty:** Hard
- **Topics:** Array, Stack, Monotonic Stack, Range Minimum/Maximum Query

## Problem

A histogram is described by bar heights, all of width 1 and standing next to each other. Find the area of the largest axis-aligned rectangle that fits entirely inside the histogram. The rectangle may span several consecutive bars, and its height is limited by the shortest bar it covers.

This repository uses a JSON stdin/stdout adapter so the original function or data-structure task can run in the desktop arena. This short prompt excerpt is linked above; consult the original page for diagrams and additional notes.

## Input

One JSON array containing the function arguments in the listed order. Arrays, matrices, strings, numbers, and null values use JSON syntax.

Function arguments:

- `heights`: integer[]

Return type: integer.

## Output

Print the function result as one compact JSON value. For in-place questions, print the resulting mutated value.

## Constraints

- 1 <= heights.length <= 10^5
- 0 <= heights[i] <= 10^4

## Tests

Sample cases match the public examples. Judge cases were generated for this repository from a reference solution and are not LeetCode's private judge data. JSON output must be compact and use the canonical order shown in the expected-output files.
