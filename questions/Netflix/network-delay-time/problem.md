# Network Delay Time

- **LeetCode:** [743. Network Delay Time](https://leetcode.com/problems/network-delay-time)
- **Difficulty:** Medium
- **Topics:** Depth-First Search, Breadth-First Search, Graph Theory, Heap (Priority Queue), Shortest Path, Dijkstra's Algorithm

## Problem

Directed weighted edges describe the time for signals to travel among n nodes labeled from 1 to n. A signal begins at node k; return the earliest time by which every node can receive it, or -1 when some node is unreachable.

This repository uses a JSON stdin/stdout adapter so the original function or data-structure task can run in the desktop arena. This short prompt excerpt is linked above; consult the original page for diagrams and additional notes.

## Input

One JSON array containing the function arguments in the listed order. Arrays, matrices, strings, numbers, and null values use JSON syntax.

Function arguments:

- `times`: integer[][]
- `n`: integer
- `k`: integer

Return type: integer.

## Output

Print the function result as one compact JSON value. For in-place questions, print the resulting mutated value.

## Constraints

- 1 <= k <= n <= 100
- 1 <= times.length <= 6000
- Each edge contains exactly three integers.
- 1 <= u, v <= n and u != v for each edge.
- 0 <= w <= 100 for every edge weight.
- No directed edge pair is repeated.

## Tests

Sample cases match the public examples. Judge cases were generated for this repository from a reference solution and are not LeetCode's private judge data. JSON output must be compact and use the canonical order shown in the expected-output files.
