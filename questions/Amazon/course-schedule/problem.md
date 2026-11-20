# Course Schedule

- **LeetCode:** [207. Course Schedule](https://leetcode.com/problems/course-schedule)
- **Difficulty:** Medium
- **Topics:** Depth-First Search, Breadth-First Search, Graph Theory, Topological Sort, Directed Acyclic Graph

## Problem

A pair [a, b] means course b must be completed before course a. Return whether it is possible to complete every course.

This repository uses a JSON stdin/stdout adapter so the original function or data-structure task can run in the desktop arena. This short prompt excerpt is linked above; consult the original page for diagrams and additional notes.

## Input

One JSON array containing the function arguments in the listed order. Arrays, matrices, strings, numbers, and null values use JSON syntax.

Function arguments:

- `numCourses`: integer
- `prerequisites`: integer[][]

Return type: boolean

## Output

Print the function result as one compact JSON value. For in-place questions, print the resulting mutated value.

## Constraints

- There are 1 to 2000 courses.
- There are at most 5000 prerequisite pairs.
- Each pair has two course indices from 0 through numCourses - 1.
- No pair is repeated.

## Tests

Sample cases match the public examples. Judge cases were generated for this repository from a reference solution and are not LeetCode's private judge data. JSON output must be compact and use the canonical order shown in the expected-output files.
