# High Five

- **LeetCode:** [1086. High Five](https://leetcode.com/problems/high-five)
- **Difficulty:** Easy
- **Topics:** Array, Hash Table, Sorting, Heap (Priority Queue)

## Problem

Each record is a pair of a student id and one exam score. For every student, keep the five largest scores, add them, and divide by five, rounding down to an integer. Return one [id, average] pair per student, ordered by increasing id. Every student appearing in the input has at least five recorded scores.

This repository uses a JSON stdin/stdout adapter so the original function or data-structure task can run in the desktop arena. This short prompt excerpt is linked above; consult the original page for diagrams and additional notes.

## Input

One JSON array containing the function arguments in the listed order. Arrays, matrices, strings, numbers, and null values use JSON syntax.

Function arguments:

- `items`: integer[][]

Return type: integer[][].

## Output

Print the function result as one compact JSON value. For in-place questions, print the resulting mutated value.

## Constraints

- 1 <= items.length <= 1000
- items[i].length == 2
- 1 <= items[i][0] <= 1000
- 0 <= items[i][1] <= 100
- each student id has at least five scores

## Tests

Sample cases match the public examples. Judge cases were generated for this repository from a reference solution and are not LeetCode's private judge data. JSON output must be compact and use the canonical order shown in the expected-output files.
