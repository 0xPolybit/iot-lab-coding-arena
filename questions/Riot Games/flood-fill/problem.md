# Flood Fill

- **LeetCode:** [733. Flood Fill](https://leetcode.com/problems/flood-fill)
- **Difficulty:** Easy
- **Topics:** Array, Depth-First Search, Breadth-First Search, Matrix

## Problem

Starting at a pixel in an image, recolor it and every pixel connected to it through four-directional neighbors that share its original color. Return the modified image; if the new color is already present at the starting point, leave the image unchanged.

This repository uses a JSON stdin/stdout adapter so the original function or data-structure task can run in the desktop arena. This short prompt excerpt is linked above; consult the original page for diagrams and additional notes.

## Input

One JSON array containing the function arguments in the listed order. Arrays, matrices, strings, numbers, and null values use JSON syntax.

Function arguments:

- `image`: integer[][]
- `sr`: integer
- `sc`: integer
- `color`: integer

Return type: integer[][].

## Output

Print the function result as one compact JSON value. For in-place questions, print the resulting mutated value.

## Constraints

- m == image.length
- n == image[i].length
- 1 <= m, n <= 50
- 0 <= image[i][j], color < 2^16
- 0 <= sr < m
- 0 <= sc < n

## Tests

Sample cases match the public examples. Judge cases were generated for this repository from a reference solution and are not LeetCode's private judge data. JSON output must be compact and use the canonical order shown in the expected-output files.
