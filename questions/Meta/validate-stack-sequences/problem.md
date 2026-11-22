# Validate Stack Sequences

- **LeetCode:** [946. Validate Stack Sequences](https://leetcode.com/problems/validate-stack-sequences)
- **Difficulty:** Medium
- **Topics:** Array, Stack, Simulation
- **Method:** `validateStackSequences`

## Problem

The values in pushed are distinct and are pushed onto an empty stack in the given order. Pops may be interleaved with the pushes at any point. Decide whether popped is the sequence of removed values that some valid interleaving of pushes and pops could produce.

This repository uses a JSON stdin/stdout adapter so the original function or data-structure task can run in the desktop arena. This short prompt excerpt is linked above; consult the original page for diagrams and additional notes.

## Input

One JSON array containing the function arguments in the listed order. Arrays, matrices, strings, numbers, and null values use JSON syntax.

Function arguments:

- `pushed`: integer[]
- `popped`: integer[]

Return type: boolean.

## Output

Print the function result as one compact JSON value. For in-place questions, print the resulting mutated value.

## Constraints

- 1 <= pushed.length <= 1000
- 0 <= pushed[i] <= 1000
- All values in pushed are unique.
- popped.length == pushed.length
- popped is a permutation of pushed.

## Tests

Sample cases match the public examples. Judge cases were generated for this repository from a reference solution and are not LeetCode's private judge data. JSON output must be compact and use the canonical order shown in the expected-output files.
