# Count the Number of Inversions

- **LeetCode:** [3193. Count the Number of Inversions](https://leetcode.com/problems/count-the-number-of-inversions)
- **Difficulty:** Hard
- **Topics:** Array, Dynamic Programming

## Problem

Count permutations of `[0, 1, ..., n - 1]` that satisfy every requested inversion count for the prefix ending at the given index. An inversion is a pair of positions i < j whose earlier value is larger; return the count modulo 1,000,000,007.

This repository uses a JSON stdin/stdout adapter so the original function or data-structure task can run in the desktop arena. This short prompt excerpt is linked above; consult the original page for diagrams and additional notes.

## Input

One JSON array containing the function arguments in the listed order. Arrays, matrices, strings, numbers, and null values use JSON syntax.

Function arguments:

- `n`: integer
- `requirements`: integer[][]

Return type: integer.

## Output

Print the function result as one compact JSON value.

## Constraints

- 2 <= n <= 300
- 1 <= requirements.length <= n
- Each requirement is [end, count], with 0 <= end <= n - 1 and 0 <= count <= 400.
- Requirement endpoints are distinct, and at least one requirement has end = n - 1.

## Tests

Sample cases match the public examples. Judge cases were generated for this repository from a reference solution and are not LeetCode's private judge data. JSON output must be compact and use the canonical order shown in the expected-output files.
