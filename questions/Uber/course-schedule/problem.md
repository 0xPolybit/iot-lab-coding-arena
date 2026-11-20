# Course Schedule

- **LeetCode:** [207. Course Schedule](https://leetcode.com/problems/course-schedule)
- **Difficulty:** Medium
- **Topics:** Depth-First Search, Breadth-First Search, Graph Theory, Topological Sort, Directed Acyclic Graph

## Problem

There are numCourses courses numbered from 0, and each prerequisite pair [a, b] means course b must be completed before course a. Determine whether every course can be finished. This is exactly a check for cycles in the prerequisite graph, which Kahn's algorithm or a DFS coloring pass decides.

This repository uses a JSON stdin/stdout adapter so the original function or data-structure task can run in the desktop arena. This short prompt excerpt is linked above; consult the original page for diagrams and additional notes.

## Input

One JSON array containing the function arguments in the listed order. Arrays, matrices, strings, numbers, and null values use JSON syntax.

Function arguments:

- `numCourses`: integer
- `prerequisites`: integer[][]

Return type: boolean.

## Output

Print the function result as one compact JSON value. For in-place questions, print the resulting mutated value.

## Constraints

- `1 <= numCourses <= 2000`
- `0 <= prerequisites.length <= 5000`
- `prerequisites[i].length == 2`
- `0 <= a_i, b_i < numCourses`
- All the pairs in `prerequisites` are unique.

## Tests

Sample cases match the public examples. Judge cases were generated for this repository from a reference solution and are not LeetCode's private judge data. JSON output must be compact and use the canonical order shown in the expected-output files.
