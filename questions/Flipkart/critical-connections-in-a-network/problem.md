# Critical Connections in a Network

- **LeetCode:** [1192. Critical Connections in a Network](https://leetcode.com/problems/critical-connections-in-a-network)
- **Difficulty:** Hard
- **Topics:** Depth-First Search, Graph Theory, Biconnected Component, Bridge (Graph)

## Problem

A network has n servers connected by undirected links, and every server can reach every other server. A connection is critical when removing it would leave some servers unable to reach some other servers. Return all critical connections. Print each pair with its two endpoints in ascending order, and print the list of pairs in ascending lexicographic order.

This repository uses a JSON stdin/stdout adapter so the original function or data-structure task can run in the desktop arena. This short prompt excerpt is linked above; consult the original page for diagrams and additional notes.

## Input

One JSON array containing the function arguments in the listed order. Arrays, matrices, strings, numbers, and null values use JSON syntax.

Function arguments:

- `n`: integer
- `connections`: integer[][]

Return type: integer[][].

## Output

Print the function result as one compact JSON value. For in-place questions, print the resulting mutated value.

## Constraints

- 2 <= n <= 10^5
- n - 1 <= connections.length <= 10^5
- 0 <= a_i, b_i <= n - 1
- a_i != b_i
- There are no repeated connections

## Tests

Sample cases match the public examples. Judge cases were generated for this repository from a reference solution and are not LeetCode's private judge data. JSON output must be compact and use the canonical order shown in the expected-output files.
