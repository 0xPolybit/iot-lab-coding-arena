# Is Graph Bipartite?

- **LeetCode:** [785. Is Graph Bipartite?](https://leetcode.com/problems/is-graph-bipartite)
- **Difficulty:** Medium
- **Topics:** Depth-First Search, Breadth-First Search, Union-Find, Graph Theory, Graph Coloring, Bipartite Graph

## Problem

An undirected graph is given as an adjacency list, where graph[u] lists every node joined to u. Decide whether the nodes can be split into two independent sets so that every edge crosses between the sets. Return true exactly when the graph is bipartite.

This repository uses a JSON stdin/stdout adapter so the original function or data-structure task can run in the desktop arena. This short prompt excerpt is linked above; consult the original page for diagrams and additional notes.

## Input

One JSON array containing the function arguments in the listed order. Arrays, matrices, strings, numbers, and null values use JSON syntax.

Function arguments:

- `graph`: integer[][]

Return type: boolean.

## Output

Print the function result as one compact JSON value. For in-place questions, print the resulting mutated value.

## Constraints

- graph.length == n
- 1 <= n <= 100
- 0 <= graph[u].length < n
- 0 <= graph[u][i] <= n - 1
- graph[u] does not contain u.
- All values of graph[u] are unique.
- If graph[u] contains v, then graph[v] contains u.

## Tests

Sample cases match the public examples. Judge cases were generated for this repository from a reference solution and are not LeetCode's private judge data. JSON output must be compact and use the canonical order shown in the expected-output files.
