# Reconstruct Itinerary

- **LeetCode:** [332. Reconstruct Itinerary](https://leetcode.com/problems/reconstruct-itinerary)
- **Difficulty:** Hard
- **Topics:** Array, String, Depth-First Search, Graph Theory, Sorting, Heap (Priority Queue), Eulerian Circuit, Eulerian Path, Semi-Eulerian Graph

## Problem

Each ticket is a one-way flight between two airports. Build a route that starts at JFK and uses every ticket exactly once. If several complete routes are possible, return the lexicographically smallest airport sequence.

This repository uses a JSON stdin/stdout adapter so the original function or data-structure task can run in the desktop arena. This short prompt excerpt is linked above; consult the original page for diagrams and additional notes.

## Input

One JSON array containing the function arguments in the listed order. Arrays, matrices, strings, numbers, and null values use JSON syntax.

Function arguments:

- `tickets`: string[][]

Return type: string[].

## Output

Print the function result as one compact JSON value. For in-place questions, print the resulting mutated value.

## Constraints

- 1 <= tickets.length <= 300
- Each ticket contains exactly two airport codes.
- Each airport code has length 3 and uses uppercase English letters.
- The departure and arrival airports on a ticket differ.
- The tickets are guaranteed to admit a complete route starting at JFK.

## Tests

Sample cases match the public examples. Judge cases were generated for this repository from a reference solution and are not LeetCode's private judge data. JSON output must be compact and use the canonical order shown in the expected-output files.
