# Dungeon Game

- **LeetCode:** [174. Dungeon Game](https://leetcode.com/problems/dungeon-game)
- **Difficulty:** Hard
- **Topics:** Array, Dynamic Programming, Matrix

## Problem

A knight starts in the top-left room of a grid and must reach the bottom-right room, moving only right or down. Each room changes the knight's health by its value, and health must stay at least 1 at every moment, including after entering a room. Find the smallest starting health that makes the whole trip possible.

This repository uses a JSON stdin/stdout adapter so the original function or data-structure task can run in the desktop arena. This short prompt excerpt is linked above; consult the original page for diagrams and additional notes.

## Input

One JSON array containing the function arguments in the listed order. Arrays, matrices, strings, numbers, and null values use JSON syntax.

Function arguments:

- `dungeon`: integer[][]

Return type: integer.

## Output

Print the function result as one compact JSON value. For in-place questions, print the resulting mutated value.

## Constraints

- The grid has between 1 and 200 rows and between 1 and 200 columns.
- Each room value is between -1000 and 1000.

## Tests

Sample cases match the public examples. Judge cases were generated for this repository from a reference solution and are not LeetCode's private judge data. JSON output must be compact and use the canonical order shown in the expected-output files.
