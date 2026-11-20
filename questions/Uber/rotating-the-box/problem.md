# Rotating the Box

- **LeetCode:** [1861. Rotating the Box](https://leetcode.com/problems/rotating-the-box)
- **Difficulty:** Medium
- **Topics:** Array, Two Pointers, Matrix

## Problem

A box is described by a grid of stones '#', fixed obstacles '*' and empty cells '.'. Gravity pulls every stone as far right as possible until it hits another stone or an obstacle. The box is then rotated 90 degrees clockwise. Return the resulting grid. Applying gravity per row and then transposing the result gives the answer directly.

This repository uses a JSON stdin/stdout adapter so the original function or data-structure task can run in the desktop arena. This short prompt excerpt is linked above; consult the original page for diagrams and additional notes.

## Input

One JSON array containing the function arguments in the listed order. Arrays, matrices, strings, numbers, and null values use JSON syntax.

Function arguments:

- `boxGrid`: character[][]

Return type: character[][].

## Output

Print the function result as one compact JSON value. For in-place questions, print the resulting mutated value.

## Constraints

- `m == boxGrid.length`
- `n == boxGrid[i].length`
- `1 <= m, n <= 500`
- `boxGrid[i][j]` is `'#'`, `'*'` or `'.'`.

## Tests

Sample cases match the public examples. Judge cases were generated for this repository from a reference solution and are not LeetCode's private judge data. JSON output must be compact and use the canonical order shown in the expected-output files.
