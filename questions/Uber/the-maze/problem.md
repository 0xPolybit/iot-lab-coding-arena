# The Maze

- **LeetCode:** [490. The Maze](https://leetcode.com/problems/the-maze)
- **Difficulty:** Medium
- **Topics:** Array, Depth-First Search, Breadth-First Search, Matrix

## Problem

A ball sits on an empty cell of a binary maze where 1 is a wall and 0 is open space. Once pushed, the ball rolls in that direction until it reaches a wall or the maze boundary, and only then may it change direction. Decide whether the ball can stop at the destination cell. The start and destination are [row, col] pairs. Treat every possible stopping cell as a graph node and search those nodes.

This repository uses a JSON stdin/stdout adapter so the original function or data-structure task can run in the desktop arena. This short prompt excerpt is linked above; consult the original page for diagrams and additional notes.

## Input

One JSON array containing the function arguments in the listed order. Arrays, matrices, strings, numbers, and null values use JSON syntax.

Function arguments:

- `maze`: integer[][]
- `start`: integer[]
- `destination`: integer[]

Return type: boolean.

## Output

Print the function result as one compact JSON value. For in-place questions, print the resulting mutated value.

## Constraints

- `m == maze.length`
- `n == maze[i].length`
- `1 <= m, n <= 100`
- `maze[i][j]` is `0` or `1`.
- `start` and `destination` are empty cells and are different.
- Rolling stops at the grid boundary, which acts like a wall.

## Tests

Sample cases match the public examples. Judge cases were generated for this repository from a reference solution and are not LeetCode's private judge data. JSON output must be compact and use the canonical order shown in the expected-output files.
