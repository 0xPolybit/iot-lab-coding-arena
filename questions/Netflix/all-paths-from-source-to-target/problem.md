# All Paths From Source to Target

- **LeetCode:** [797. All Paths From Source to Target](https://leetcode.com/problems/all-paths-from-source-to-target)
- **Difficulty:** Medium
- **Topics:** Backtracking, Depth-First Search, Breadth-First Search, Graph Theory, Directed Acyclic Graph

## Problem

Each row lists the outgoing neighbors of a node in a directed acyclic graph. Return every path from node 0 to node n - 1; to make the output deterministic, enumerate paths by depth-first search following each row's neighbor order.

This repository uses a JSON stdin/stdout adapter so the original function or data-structure task can run in the desktop arena. This short prompt excerpt is linked above; consult the original page for diagrams and additional notes.

## Input

One JSON array containing the function arguments in the listed order. Arrays, matrices, strings, numbers, and null values use JSON syntax.

Function arguments:

- `graph`: integer[][]

Return type: integer[][].

## Output

Print the function result as one compact JSON value. For in-place questions, print the resulting mutated value.

## Constraints

- n == graph.length
- 2 <= n <= 15
- 0 <= graph[i][j] < n
- graph[i][j] != i for every edge.
- Each neighbor appears at most once in each row.
- The graph is guaranteed to be acyclic.

## Tests

Sample cases match the public examples. Judge cases were generated for this repository from a reference solution and are not LeetCode's private judge data. JSON output must be compact and use the canonical order shown in the expected-output files.
