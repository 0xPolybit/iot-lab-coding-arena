# Parallel Courses

- **LeetCode:** [1136. Parallel Courses](https://leetcode.com/problems/parallel-courses)
- **Difficulty:** Medium
- **Topics:** Graph Theory, Topological Sort, Directed Acyclic Graph

## Problem

Courses are numbered from 1 through n, and each relation [a, b] requires a before b. Each term may include any courses whose prerequisites were completed in earlier terms. Return the minimum number of terms needed to finish all courses, or -1 if a dependency cycle makes completion impossible.

This repository uses a JSON stdin/stdout adapter so the original function or data-structure task can run in the desktop arena. This short prompt excerpt is linked above; consult the original page for diagrams and additional notes.

## Input

One JSON array containing the function arguments in the listed order. Arrays, matrices, strings, numbers, and null values use JSON syntax.

Function arguments:

- `n`: integer
- `relations`: integer[][]

Return type: integer.

## Output

Print the function result as one compact JSON value. For in-place questions, print the resulting mutated value.

## Constraints

- 1 <= n <= 5000
- 1 <= relations.length <= 5000
- Each relation contains exactly two integers.
- 1 <= a, b <= n
- a != b for every relation.
- No relation pair is repeated.

## Tests

Sample cases match the public examples. Judge cases were generated for this repository from a reference solution and are not LeetCode's private judge data. JSON output must be compact and use the canonical order shown in the expected-output files.
