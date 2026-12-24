# Walking Robot Simulation

- **LeetCode:** [874. Walking Robot Simulation](https://leetcode.com/problems/walking-robot-simulation)
- **Difficulty:** Medium
- **Topics:** Array, Hash Table, Simulation

## Problem

A robot begins at the origin of a plane, facing the positive y direction, and executes a list of commands. A command of -2 turns it 90 degrees left, -1 turns it 90 degrees right, and a value from 0 to 9 moves it forward that many unit steps. Some lattice points contain obstacles: the robot halts one step before entering an obstacle and carries on with the remaining commands. Report the largest squared Euclidean distance from the origin that the robot ever reaches.

This repository uses a JSON stdin/stdout adapter so the original function or data-structure task can run in the desktop arena. This short prompt excerpt is linked above; consult the original page for diagrams and additional notes.

## Input

One JSON array containing the function arguments in the listed order. Arrays, matrices, strings, numbers, and null values use JSON syntax.

Function arguments:

- `commands`: integer[]
- `obstacles`: integer[][]

Return type: integer.

## Output

Print the function result as one compact JSON value. For in-place questions, print the resulting mutated value.

## Constraints

- 1 <= commands.length <= 10^4
- commands[i] is one of -2, -1, or an integer from 0 through 9
- 0 <= obstacles.length <= 10^4
- -3 * 10^4 <= xi, yi <= 3 * 10^4
- All obstacle coordinates are distinct, and no obstacle sits at the origin

## Tests

Sample cases match the public examples. Judge cases were generated for this repository from a reference solution and are not LeetCode's private judge data. JSON output must be compact and use the canonical order shown in the expected-output files.
