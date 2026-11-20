# Employee Free Time

- **LeetCode:** [759. Employee Free Time](https://leetcode.com/problems/employee-free-time)
- **Difficulty:** Hard
- **Topics:** Array, Sweep Line, Sorting, Heap (Priority Queue)

## Problem

Every employee supplies a sorted list of non-overlapping working intervals. Return every maximal stretch of time during which all employees are free at the same time, sorted by start time. Only finite stretches of positive length are reported, so time before the first shift and after the last shift is ignored.

This repository uses a JSON stdin/stdout adapter so the original function or data-structure task can run in the desktop arena. This short prompt excerpt is linked above; consult the original page for diagrams and additional notes.

## Input

One JSON array containing the function arguments in the listed order. Arrays, matrices, strings, numbers, and null values use JSON syntax.

Function arguments:

- `schedule`: integer[][][]

Return type: integer[][].

## Output

Print the function result as one compact JSON value. For in-place questions, print the resulting mutated value.

## Constraints

- 1 <= schedule.length <= 50
- 1 <= schedule[i].length <= 50
- 0 <= start < end <= 10^8 for every interval
- each employee's intervals are non-overlapping and sorted by start

## Tests

Sample cases match the public examples. Judge cases were generated for this repository from a reference solution and are not LeetCode's private judge data. JSON output must be compact and use the canonical order shown in the expected-output files.
