# Rectangle Area

- **LeetCode:** [223. Rectangle Area](https://leetcode.com/problems/rectangle-area)
- **Difficulty:** Medium
- **Topics:** Math, Geometry

## Problem

Two axis-aligned rectangles are described by the coordinates of their bottom-left and top-right corners. Return the total area covered by their union, counting an overlapping region only once.

This repository uses a JSON stdin/stdout adapter so the original function or data-structure task can run in the desktop arena. This short prompt excerpt is linked above; consult the original page for diagrams and additional notes.

## Input

One JSON array containing the function arguments in the listed order. Arrays, matrices, strings, numbers, and null values use JSON syntax.

Function arguments:

- `ax1`: integer
- `ay1`: integer
- `ax2`: integer
- `ay2`: integer
- `bx1`: integer
- `by1`: integer
- `bx2`: integer
- `by2`: integer

Return type: integer.

## Output

Print the function result as one compact JSON value. For in-place questions, print the resulting mutated value.

## Constraints

- `-10^4 <= ax1 <= ax2 <= 10^4`
- `-10^4 <= ay1 <= ay2 <= 10^4`
- `-10^4 <= bx1 <= bx2 <= 10^4`
- `-10^4 <= by1 <= by2 <= 10^4`

## Tests

Sample cases match the public examples. Judge cases were generated for this repository from a reference solution and are not LeetCode's private judge data. JSON output must be compact and use the canonical order shown in the expected-output files.
