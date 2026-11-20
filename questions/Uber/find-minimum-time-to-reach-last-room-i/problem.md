# Find Minimum Time to Reach Last Room I

- **LeetCode:** [3341. Find Minimum Time to Reach Last Room I](https://leetcode.com/problems/find-minimum-time-to-reach-last-room-i)
- **Difficulty:** Medium
- **Topics:** Array, Graph Theory, Heap (Priority Queue), Matrix, Shortest Path

## Problem

A dungeon is an n by m grid, and moving between side-adjacent rooms takes one second. A cell may only be entered once its moveTime value has passed; you may wait in place before starting the move. Starting in the top-left room at time 0, return the earliest time at which the bottom-right room can be entered. Treat rooms as graph nodes and run Dijkstra with the waiting rule folded into each edge relaxation.

This repository uses a JSON stdin/stdout adapter so the original function or data-structure task can run in the desktop arena. This short prompt excerpt is linked above; consult the original page for diagrams and additional notes.

## Input

One JSON array containing the function arguments in the listed order. Arrays, matrices, strings, numbers, and null values use JSON syntax.

Function arguments:

- `moveTime`: integer[][]

Return type: integer.

## Output

Print the function result as one compact JSON value. For in-place questions, print the resulting mutated value.

## Constraints

- `2 <= n == moveTime.length <= 50`
- `2 <= m == moveTime[i].length <= 50`
- `0 <= moveTime[i][j] <= 10^9`
- `moveTime[0][0] == 0`

## Tests

Sample cases match the public examples. Judge cases were generated for this repository from a reference solution and are not LeetCode's private judge data. JSON output must be compact and use the canonical order shown in the expected-output files.
