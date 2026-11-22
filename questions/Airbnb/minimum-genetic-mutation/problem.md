# Minimum Genetic Mutation

- **LeetCode:** [433. Minimum Genetic Mutation](https://leetcode.com/problems/minimum-genetic-mutation)
- **Difficulty:** Medium
- **Topics:** Hash Table, String, Breadth-First Search, Bidirectional Search
- **Method:** `minMutation`

## Problem

A gene is an 8-character string built from the letters A, C, G and T. One mutation replaces exactly one letter of a gene with a different letter. Starting from startGene, find the fewest mutations that reach endGene, where every gene produced along the way, including endGene, must be listed in bank. The starting gene is assumed to be valid even when it is not in bank. Return -1 when endGene cannot be reached.

This repository uses a JSON stdin/stdout adapter so the original function or data-structure task can run in the desktop arena. This short prompt excerpt is linked above; consult the original page for diagrams and additional notes.

## Input

One JSON array containing the function arguments in the listed order. Arrays, matrices, strings, numbers, and null values use JSON syntax.

Function arguments:

- `startGene`: string
- `endGene`: string
- `bank`: string[]

Return type: integer.

## Output

Print the function result as one compact JSON value. For in-place questions, print the resulting mutated value.

## Constraints

- 0 <= bank.length <= 10
- Every gene, including startGene and endGene, has length 8.
- Genes use only the letters A, C, G and T.

## Tests

Sample cases match the public examples. Judge cases were generated for this repository from a reference solution and are not LeetCode's private judge data. JSON output must be compact and use the canonical order shown in the expected-output files.
