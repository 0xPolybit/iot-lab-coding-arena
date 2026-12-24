# Trapping Rain Water

- **LeetCode:** [42. Trapping Rain Water](https://leetcode.com/problems/trapping-rain-water)
- **Difficulty:** Hard
- **Topics:** Array, Two Pointers, Dynamic Programming, Stack, Monotonic Stack

## Problem

Given an array where each element is the height of a bar of width 1 standing on a line, compute how much rainwater stays trapped between the bars after it rains. Water above index i is bounded by the tallest bar somewhere to its left and the tallest bar somewhere to its right, and it is limited by the shorter of those two maxima. The bars at the two ends cannot hold water outside the array, so only interior pockets count.

This repository uses a JSON stdin/stdout adapter so the original function or data-structure task can run in the desktop arena. This short prompt excerpt is linked above; consult the original page for diagrams and additional notes.

## Input

One JSON array containing the function arguments in the listed order. Arrays, matrices, strings, numbers, and null values use JSON syntax.

Function arguments:

- `height`: integer[]

Return type: integer.

## Output

Print the function result as one compact JSON value. For in-place questions, print the resulting mutated value.

## Constraints

- 1 <= height.length <= 2 * 10^4
- 0 <= height[i] <= 10^5

## Tests

Sample cases match the public examples. Judge cases were generated for this repository from a reference solution and are not LeetCode's private judge data. JSON output must be compact and use the canonical order shown in the expected-output files.
