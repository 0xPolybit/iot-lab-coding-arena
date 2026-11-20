# Course Schedule II

- **LeetCode:** [210. Course Schedule II](https://leetcode.com/problems/course-schedule-ii)
- **Difficulty:** Medium
- **Topics:** Depth-First Search, Breadth-First Search, Graph Theory, Topological Sort

## Problem

Courses are numbered from zero, and each prerequisite pair [a, b] means course b must be completed before course a. Return an order that completes every course, or an empty array if the dependencies contain a cycle. For this adapter, depth-first search visits course numbers and outgoing edges in ascending order, then reverses the finishing order; this defines the canonical result when multiple orders are valid.

This repository uses a JSON stdin/stdout adapter so the original function or data-structure task can run in the desktop arena. This short prompt excerpt is linked above; consult the original page for diagrams and additional notes.

## Input

One JSON array containing the function arguments in the listed order. Arrays, matrices, strings, numbers, and null values use JSON syntax.

Function arguments:

- `numCourses`: integer
- `prerequisites`: integer[][]

Return type: integer[].

## Output

Print the function result as one compact JSON value. For in-place questions, print the resulting mutated value.

## Constraints

- 1 <= numCourses <= 2000
- 0 <= prerequisites.length <= numCourses * (numCourses - 1)
- Each prerequisite pair contains exactly two integers.
- 0 <= a, b < numCourses
- a != b for every pair.
- No prerequisite pair is repeated.

## Tests

Sample cases match the public examples. Judge cases were generated for this repository from a reference solution and are not LeetCode's private judge data. JSON output must be compact and use the canonical order shown in the expected-output files.
