# Robot Return to Origin

- **LeetCode:** [657. Robot Return to Origin](https://leetcode.com/problems/robot-return-to-origin)
- **Difficulty:** Easy
- **Topics:** String, Simulation

## Problem

A robot starts at the origin of a two-dimensional plane. It reads a sequence of moves where U, D, L and R step one unit up, down, left and right. Decide whether the robot ends exactly where it started.

This repository uses a JSON stdin/stdout adapter so the original function or data-structure task can run in the desktop arena. This short prompt excerpt is linked above; consult the original page for diagrams and additional notes.

## Input

One JSON array containing the function arguments in the listed order. Arrays, matrices, strings, numbers, and null values use JSON syntax.

Function arguments:

- `moves`: string

Return type: boolean.

## Output

Print the function result as one compact JSON value. For in-place questions, print the resulting mutated value.

## Constraints

- 1 <= moves.length <= 2 * 10^4
- moves[i] is one of 'U', 'D', 'L', 'R'

## Tests

Sample cases match the public examples. Judge cases were generated for this repository from a reference solution and are not LeetCode's private judge data. JSON output must be compact and use the canonical order shown in the expected-output files.
