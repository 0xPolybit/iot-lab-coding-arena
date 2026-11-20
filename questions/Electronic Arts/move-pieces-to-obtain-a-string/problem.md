# Move Pieces to Obtain a String

- **LeetCode:** [2337. Move Pieces to Obtain a String](https://leetcode.com/problems/move-pieces-to-obtain-a-string)
- **Difficulty:** Medium
- **Topics:** Two Pointers, String

## Problem

A string contains movable L and R pieces plus blank spaces. An L piece can move one step left into a blank, an R piece can move one step right into a blank, and pieces cannot pass one another. Decide whether the start string can become the target.

This repository uses a JSON stdin/stdout adapter so the original function or data-structure task can run in the desktop arena. This short prompt excerpt is linked above; consult the original page for diagrams and additional notes.

## Input

One JSON array containing the function arguments in the listed order. Arrays, matrices, strings, numbers, and null values use JSON syntax.

Function arguments:

- `start`: string
- `target`: string

Return type: boolean.

## Output

Print the function result as one compact JSON value. For in-place questions, print the resulting mutated value.

## Constraints

- 1 <= start.length == target.length <= 10^5
- start and target contain only 'L', 'R', and '_'.

## Tests

Sample cases match the public examples. Judge cases were generated for this repository from a reference solution and are not LeetCode's private judge data. JSON output must be compact and use the canonical order shown in the expected-output files.
