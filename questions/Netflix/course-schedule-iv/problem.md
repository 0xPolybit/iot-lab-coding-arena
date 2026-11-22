# Course Schedule IV

- **LeetCode:** [1462. Course Schedule IV](https://leetcode.com/problems/course-schedule-iv)
- **Difficulty:** Medium
- **Topics:** Depth-First Search, Breadth-First Search, Graph Theory, Topological Sort
- **Method:** `checkIfPrerequisite`

## Problem

There are numCourses courses labelled from 0 to numCourses - 1. A pair [a, b] in prerequisites means course a must be completed before course b. These requirements chain together, so a prerequisite of a prerequisite is also a prerequisite. For each query [u, v], report whether course u must be completed before course v, directly or through a chain of prerequisites. Return one boolean per query, in query order.

This repository uses a JSON stdin/stdout adapter so the original function or data-structure task can run in the desktop arena. This short prompt excerpt is linked above; consult the original page for diagrams and additional notes.

## Input

One JSON array containing the function arguments in the listed order. Arrays, matrices, strings, numbers, and null values use JSON syntax.

Function arguments:

- `numCourses`: integer
- `prerequisites`: integer[][]
- `queries`: integer[][]

Return type: boolean[].

## Output

Print the function result as one compact JSON value. For in-place questions, print the resulting mutated value.

## Constraints

- 2 <= numCourses <= 100
- 0 <= prerequisites.length <= numCourses * (numCourses - 1) / 2
- prerequisites[i].length == 2, and the two numbers in each pair are different.
- All pairs in prerequisites are unique, and the prerequisites form no cycle.
- 1 <= queries.length <= 10^4
- Each query is [u, v] with 0 <= u, v <= numCourses - 1 and u != v.

## Tests

Sample cases match the public examples. Judge cases were generated for this repository from a reference solution and are not LeetCode's private judge data. JSON output must be compact and use the canonical order shown in the expected-output files.
