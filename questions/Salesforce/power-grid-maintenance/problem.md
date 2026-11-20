# Power Grid Maintenance

- **LeetCode:** [3607. Power Grid Maintenance](https://leetcode.com/problems/power-grid-maintenance)
- **Difficulty:** Medium
- **Topics:** Array, Hash Table, Depth-First Search, Breadth-First Search, Union-Find, Graph Theory, Heap (Priority Queue), Ordered Set

## Problem

The stations form connected power grids from the supplied connections. A check for an online station returns that station; a check for an offline station returns the smallest online station in its grid, or -1 if none remain. Shutdown operations take a station offline, and each check contributes one result.

This repository uses a JSON stdin/stdout adapter so the original function or data-structure task can run in the desktop arena. This short prompt excerpt is linked above; consult the original page for diagrams and additional notes.

## Input

One JSON array containing the function arguments in the listed order. Arrays, matrices, strings, numbers, and null values use JSON syntax.

Function arguments:

- `c`: integer
- `connections`: integer[][]
- `queries`: integer[][]

Return type: integer[].

## Output

Print the function result as one compact JSON value.

## Constraints

- 1 <= c <= 10^5
- 0 <= connections.length <= min(10^5, c * (c - 1) / 2)
- Each connection has two distinct station IDs from 1 through c.
- 1 <= queries.length <= 2 * 10^5
- Each query has two integers: its type is 1 or 2, and its station ID is from 1 through c.

## Tests

Sample cases match the public examples. Judge cases were generated for this repository from a reference solution and are not LeetCode's private judge data. JSON output must be compact and use the canonical order shown in the expected-output files.
