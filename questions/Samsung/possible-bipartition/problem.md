# Possible Bipartition

- **LeetCode:** [886. Possible Bipartition](https://leetcode.com/problems/possible-bipartition)
- **Difficulty:** Medium
- **Topics:** Depth-First Search, Breadth-First Search, Union-Find, Graph Theory, Graph Coloring, Bipartite Graph

## Problem

There are n people numbered 1 through n, and a list of pairs who dislike each other. Split everyone into two groups so that no pair of people who dislike each other ends up in the same group. Return true when such a split exists, and false otherwise.

This repository uses a JSON stdin/stdout adapter so the original function or data-structure task can run in the desktop arena. This short prompt excerpt is linked above; consult the original page for diagrams and additional notes.

## Input

One JSON array containing the function arguments in the listed order. Arrays, matrices, strings, numbers, and null values use JSON syntax.

Function arguments:

- `n`: integer
- `dislikes`: integer[][]

Return type: boolean.

## Output

Print the function result as one compact JSON value. For in-place questions, print the resulting mutated value.

## Constraints

- 1 <= n <= 2000
- 0 <= dislikes.length <= 10^4
- dislikes[i].length == 2
- 1 <= a_i < b_i <= n
- All pairs in dislikes are unique.

## Tests

Sample cases match the public examples. Judge cases were generated for this repository from a reference solution and are not LeetCode's private judge data. JSON output must be compact and use the canonical order shown in the expected-output files.
