# Last Stone Weight

- **LeetCode:** [1046. Last Stone Weight](https://leetcode.com/problems/last-stone-weight)
- **Difficulty:** Easy
- **Topics:** Array, Heap (Priority Queue)

## Problem

Repeatedly take the two heaviest stones and smash them together. Equal weights destroy both stones; unequal weights destroy the lighter one and replace the heavier one with the difference. Return the weight of the final stone, or 0 when nothing remains.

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
