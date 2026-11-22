# Spiral Matrix III

- **LeetCode:** [885. Spiral Matrix III](https://leetcode.com/problems/spiral-matrix-iii)
- **Difficulty:** Medium
- **Topics:** Array, Matrix, Simulation
- **Method:** `spiralMatrixIII`

## Problem

A walker begins at cell (rStart, cStart) of a rows x cols grid and faces east. It then walks a clockwise spiral whose legs have lengths 1, 1, 2, 2, 3, 3, and so on, turning clockwise after each leg. The walk keeps going past the grid boundary, but only cells inside the grid count. Return those cells as [row, column] pairs, in the order the walker first visits them, stopping once every cell of the grid has been listed.

This repository uses a JSON stdin/stdout adapter so the original function or data-structure task can run in the desktop arena. This short prompt excerpt is linked above; consult the original page for diagrams and additional notes.

## Input

One JSON array containing the function arguments in the listed order. Arrays, matrices, strings, numbers, and null values use JSON syntax.

Function arguments:

- `rows`: integer
- `cols`: integer
- `rStart`: integer
- `cStart`: integer

Return type: integer[][].

## Output

Print the function result as one compact JSON value. For in-place questions, print the resulting mutated value.

## Constraints

- 1 <= rows, cols <= 100
- 0 <= rStart < rows
- 0 <= cStart < cols

## Tests

Sample cases match the public examples. Judge cases were generated for this repository from a reference solution and are not LeetCode's private judge data. JSON output must be compact and use the canonical order shown in the expected-output files.
