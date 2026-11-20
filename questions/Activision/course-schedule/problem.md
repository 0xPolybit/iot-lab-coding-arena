# Course Schedule

- **LeetCode:** [207. Course Schedule](https://leetcode.com/problems/course-schedule)
- **Difficulty:** Medium
- **Topics:** Depth-First Search, Breadth-First Search, Graph Theory, Topological Sort, Directed Acyclic Graph

## Problem

There are numCourses courses, and each pair [course, prerequisite] says the prerequisite must be completed first. Return whether it is possible to finish every course.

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

- There are between 1 and 2000 courses.
- There are at most 5000 prerequisite pairs, each containing exactly two course indices.
- Every course index is in the range from 0 through numCourses - 1, and pairs are unique.

## Tests

Sample cases match the public examples. Judge cases were generated for this repository from a reference solution and are not LeetCode's private judge data. JSON output must be compact and use the canonical order shown in the expected-output files.
