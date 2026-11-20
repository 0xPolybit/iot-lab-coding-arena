# Course Schedule II

- **LeetCode:** [210. Course Schedule II](https://leetcode.com/problems/course-schedule-ii)
- **Difficulty:** Medium
- **Topics:** Depth-First Search, Breadth-First Search, Graph Theory, Topological Sort

## Problem

Order the courses so that every prerequisite pair is respected: for a pair [a, b], course b must be taken before course a. If several valid orders exist, return the lexicographically smallest one, and return an empty array when the prerequisites contain a cycle.

This repository uses a JSON stdin/stdout adapter so the original function or data-structure task can run in the desktop arena. This short prompt excerpt is linked above; consult the original page for diagrams and additional notes.

## Input

One JSON array containing the function arguments in the listed order. Arrays, matrices, strings, numbers, and null values use JSON syntax.

Function arguments:

- `numCourses`: integer
- `prerequisites`: integer[][]

Return type: integer[].

## Output

Print the function result as one compact JSON value. For in-place questions, print the resulting mutated value. Return the lexicographically smallest valid order, or an empty array.

## Constraints

- The number of courses is between 1 and 2000.
- There are between 0 and 5000 prerequisite pairs.
- Each pair has exactly two labels, both between 0 and numCourses - 1.
- All prerequisite pairs are distinct.

## Tests

Sample cases match the public examples. Judge cases were generated for this repository from a reference solution and are not LeetCode's private judge data. JSON output must be compact and use the canonical order shown in the expected-output files.
