# Bus Routes

- **LeetCode:** [815. Bus Routes](https://leetcode.com/problems/bus-routes)
- **Difficulty:** Hard
- **Topics:** Array, Hash Table, Breadth-First Search

## Problem

Each bus route is a list of stops that one bus repeats forever in a cycle. You begin at the source stop without being on any bus and want to reach the target stop using buses only. Return the smallest number of buses you must board, or -1 if the target cannot be reached. Treating buses as nodes connected when they share a stop turns the task into a shortest-path search.

This repository uses a JSON stdin/stdout adapter so the original function or data-structure task can run in the desktop arena. This short prompt excerpt is linked above; consult the original page for diagrams and additional notes.

## Input

One JSON array containing the function arguments in the listed order. Arrays, matrices, strings, numbers, and null values use JSON syntax.

Function arguments:

- `routes`: integer[][]
- `source`: integer
- `target`: integer

Return type: integer.

## Output

Print the function result as one compact JSON value. For in-place questions, print the resulting mutated value.

## Constraints

- `1 <= routes.length <= 500`
- `1 <= routes[i].length <= 10^5`
- All the values of `routes[i]` are unique.
- `sum(routes[i].length) <= 10^5`
- `0 <= routes[i][j] < 10^6`
- `0 <= source, target < 10^6`

## Tests

Sample cases match the public examples. Judge cases were generated for this repository from a reference solution and are not LeetCode's private judge data. JSON output must be compact and use the canonical order shown in the expected-output files.
