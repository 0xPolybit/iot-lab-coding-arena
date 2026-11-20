# Last Stone Weight

- **LeetCode:** [1046. Last Stone Weight](https://leetcode.com/problems/last-stone-weight)
- **Difficulty:** Easy
- **Topics:** Array, Heap (Priority Queue)

## Problem

Repeatedly take the two heaviest stones and smash them together. When the two weights are equal both stones disappear; otherwise the lighter stone disappears and the heavier stone is replaced by the difference of the two weights. Stop when at most one stone remains and return its weight, or 0 when no stone is left.

This repository uses a JSON stdin/stdout adapter so the original function or data-structure task can run in the desktop arena. This short prompt excerpt is linked above; consult the original page for diagrams and additional notes.

## Input

One JSON array containing the function arguments in the listed order. Arrays, matrices, strings, numbers, and null values use JSON syntax.

Function arguments:

- `stones`: integer[]

Return type: integer.

## Output

Print the function result as one compact JSON value. For in-place questions, print the resulting mutated value.

## Constraints

- 1 <= stones.length <= 30
- 1 <= stones[i] <= 1000

## Tests

Sample cases match the public examples. Judge cases were generated for this repository from a reference solution and are not LeetCode's private judge data. JSON output must be compact and use the canonical order shown in the expected-output files.
