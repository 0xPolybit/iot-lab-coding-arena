# Paint House III

- **LeetCode:** [1473. Paint House III](https://leetcode.com/problems/paint-house-iii)
- **Difficulty:** Hard
- **Topics:** Array, Dynamic Programming

## Problem

A row of houses must end up painted with colors numbered 1 through n, where n is the number of columns in cost. Entries of houses that are nonzero are already painted and may not change or cost anything; zero entries still need paint, and painting house i with color c costs cost[i][c - 1]. A neighborhood is a maximal block of consecutive houses sharing one color. Return the cheapest way to finish with exactly target neighborhoods, or -1 when that is impossible. The row length is houses.length and the color count is cost[i].length.

This repository uses a JSON stdin/stdout adapter so the original function or data-structure task can run in the desktop arena. This short prompt excerpt is linked above; consult the original page for diagrams and additional notes.

## Input

One JSON array containing the function arguments in the listed order. Arrays, matrices, strings, numbers, and null values use JSON syntax.

Function arguments:

- `houses`: integer[]
- `cost`: integer[][]
- `target`: integer

Return type: integer.

## Output

Print the function result as one compact JSON value. For in-place questions, print the resulting mutated value.

## Constraints

- 1 <= houses.length <= 100
- 1 <= cost[i].length <= 20
- houses.length == cost.length
- 1 <= target <= houses.length
- 0 <= houses[i] <= cost[i].length
- 1 <= cost[i][j] <= 10^4

## Tests

Sample cases match the public examples. Judge cases were generated for this repository from a reference solution and are not LeetCode's private judge data. JSON output must be compact and use the canonical order shown in the expected-output files.
