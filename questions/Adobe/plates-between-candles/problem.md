# Plates Between Candles

- **LeetCode:** [2055. Plates Between Candles](https://leetcode.com/problems/plates-between-candles)
- **Difficulty:** Medium
- **Topics:** Array, String, Binary Search, Prefix Sum

## Problem

A row of plates and candles is given as a string of asterisks and vertical bars. For each query range, count the plates that have at least one candle somewhere to their left and at least one candle somewhere to their right inside that range.

This repository uses a JSON stdin/stdout adapter so the original function or data-structure task can run in the desktop arena. This short prompt excerpt is linked above; consult the original page for diagrams and additional notes.

## Input

One JSON array containing the function arguments in the listed order. Arrays, matrices, strings, numbers, and null values use JSON syntax.

Function arguments:

- `s`: string
- `queries`: integer[][]

Return type: integer[].

## Output

Print the function result as one compact JSON value. For in-place questions, print the resulting mutated value.

## Constraints

- 3 <= s.length <= 10^5
- s consists of the characters * and |.
- 1 <= queries.length <= 10^5
- queries[i].length == 2
- 0 <= lefti <= righti < s.length

## Tests

Sample cases match the public examples. Judge cases were generated for this repository from a reference solution and are not LeetCode's private judge data. JSON output must be compact and use the canonical order shown in the expected-output files.
