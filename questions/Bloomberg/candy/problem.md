# Candy

- **LeetCode:** [135. Candy](https://leetcode.com/problems/candy)
- **Difficulty:** Hard
- **Topics:** Array, Greedy

## Problem

Children stand in a line, each with a rating. Hand out at least one sweet to every child, and give any child with a higher rating than an immediate neighbour strictly more sweets than that neighbour. Compute the smallest total number of sweets that satisfies all of these comparisons.

This repository uses a JSON stdin/stdout adapter so the original function or data-structure task can run in the desktop arena. This short prompt excerpt is linked above; consult the original page for diagrams and additional notes.

## Input

One JSON array containing the function arguments in the listed order. Arrays, matrices, strings, numbers, and null values use JSON syntax.

Function arguments:

- `ratings`: integer[]

Return type: integer.

## Output

Print the function result as one compact JSON value. For in-place questions, print the resulting mutated value.


## Constraints

- `1 <= ratings.length <= 2 * 10^4`
- `0 <= ratings[i] <= 2 * 10^4`

## Tests

Sample cases match the public examples. Judge cases were generated for this repository from a reference solution and are not LeetCode's private judge data. JSON output must be compact and use the canonical order shown in the expected-output files.
