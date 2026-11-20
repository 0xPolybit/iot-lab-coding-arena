# Number of Islands II

- **LeetCode:** [305. Number of Islands II](https://leetcode.com/problems/number-of-islands-ii)
- **Difficulty:** Hard
- **Topics:** Array, Hash Table, Union-Find

## Problem

A grid of m rows and n columns starts completely covered by water. Each position in the input turns one water cell into land, and you must report the number of islands after every single operation. Land connects in the four cardinal directions, and a repeated position changes nothing. A union-find structure over land cells keeps the component count up to date.

This repository uses a JSON stdin/stdout adapter so the original function or data-structure task can run in the desktop arena. This short prompt excerpt is linked above; consult the original page for diagrams and additional notes.

## Input

One JSON array containing the function arguments in the listed order. Arrays, matrices, strings, numbers, and null values use JSON syntax.

Function arguments:

- `m`: integer
- `n`: integer
- `positions`: integer[][]

Return type: integer[].

## Output

Print the function result as one compact JSON value. For in-place questions, print the resulting mutated value.

## Constraints

- `1 <= m, n <= 1000`
- `1 <= positions.length <= 10^4`
- `positions[i].length == 2`
- `0 <= row < m` and `0 <= col < n`

## Tests

Sample cases match the public examples. Judge cases were generated for this repository from a reference solution and are not LeetCode's private judge data. JSON output must be compact and use the canonical order shown in the expected-output files.
