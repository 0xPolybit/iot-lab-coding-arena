# Cherry Pickup II

- **LeetCode:** [1463. Cherry Pickup II](https://leetcode.com/problems/cherry-pickup-ii)
- **Difficulty:** Hard
- **Topics:** Array, Dynamic Programming, Matrix

## Problem

Two robots start at the top-left and top-right corners of a rows x cols grid, where each cell holds some cherries. Each minute both robots move to the next row, shifting their column by at most one, and pick every cherry in the cell they enter. A cell visited by both robots is counted only once, and both robots must reach the bottom row. Return the largest number of cherries the two robots can collect together.

This repository uses a JSON stdin/stdout adapter so the original function or data-structure task can run in the desktop arena. This short prompt excerpt is linked above; consult the original page for diagrams and additional notes.

## Input

One JSON array containing the function arguments in the listed order. Arrays, matrices, strings, numbers, and null values use JSON syntax.

Function arguments:

- `grid`: integer[][]

Return type: integer.

## Output

Print the function result as one compact JSON value. For in-place questions, print the resulting mutated value.

## Constraints

- rows == grid.length
- cols == grid[i].length
- 2 <= rows, cols <= 70
- 0 <= grid[i][j] <= 100

## Tests

Sample cases match the public examples. Judge cases were generated for this repository from a reference solution and are not LeetCode's private judge data. JSON output must be compact and use the canonical order shown in the expected-output files.
