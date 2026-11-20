# Count Ways to Build Rooms in an Ant Colony

- **LeetCode:** [1916. Count Ways to Build Rooms in an Ant Colony](https://leetcode.com/problems/count-ways-to-build-rooms-in-an-ant-colony)
- **Difficulty:** Hard
- **Topics:** Array, Math, Dynamic Programming, Tree, Depth-First Search, Graph Theory, Topological Sort, Combinatorics, DP on Trees, Fermat's Little Theorem

## Problem

Rooms 0 through n-1 must be built in an order consistent with prevRoom: room prevRoom[i] must already exist before room i can be built, and room 0 starts built. Count the valid building orders modulo 10^9 + 7.

This repository uses a JSON stdin/stdout adapter so the original function or data-structure task can run in the desktop arena. This short prompt excerpt is linked above; consult the original page for diagrams and additional notes.

## Input

One JSON array containing the function arguments in the listed order. Arrays, matrices, strings, numbers, and null values use JSON syntax.

Function arguments:

- `prevRoom`: integer[]

Return type: integer.

## Output

Print the function result as one compact JSON value. For in-place questions, print the resulting mutated value.

## Constraints

- n == prevRoom.length
- 2 <= n <= 10^5
- prevRoom[0] == -1
- 0 <= prevRoom[i] < n for all 1 <= i < n
- Every room is reachable from room 0 once all rooms are built.

## Tests

Sample cases match the public examples. Judge cases were generated for this repository from a reference solution and are not LeetCode's private judge data. JSON output must be compact and use the canonical order shown in the expected-output files.
