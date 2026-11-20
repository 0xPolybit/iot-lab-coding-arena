# Course Schedule II

- **LeetCode:** [210. Course Schedule II](https://leetcode.com/problems/course-schedule-ii)
- **Difficulty:** Medium
- **Topics:** Depth-First Search, Breadth-First Search, Graph Theory, Topological Sort

## Problem

There are numCourses courses, with each prerequisite pair `[course, prerequisite]`. Return an order that completes every prerequisite first, choosing the lexicographically smallest valid order; return an empty array if no valid order exists.

This repository uses a JSON stdin/stdout adapter so the original function or data-structure task can run in the desktop arena. This short prompt excerpt is linked above; consult the original page for diagrams and additional notes.

## Input

One JSON array containing the function arguments in the listed order. Arrays, matrices, strings, numbers, and null values use JSON syntax.

Function arguments:

- `numCourses`: integer
- `prerequisites`: integer[][]

Return type: integer[].

## Output

Print the function result as one compact JSON value.

## Constraints

- 1 <= numCourses <= 2000
- 0 <= prerequisites.length <= numCourses * (numCourses - 1)
- Each prerequisite pair has two distinct IDs in the range [0, numCourses - 1].
- All prerequisite pairs are distinct.

## Tests

Sample cases match the public examples. Judge cases were generated for this repository from a reference solution and are not LeetCode's private judge data. JSON output must be compact and use the canonical order shown in the expected-output files.
