# Pour Water

- **LeetCode:** [755. Pour Water](https://leetcode.com/problems/pour-water)
- **Difficulty:** Medium
- **Topics:** Array, Simulation

## Problem

An elevation map is given as an array of column heights, and water is poured one unit at a time at index k. Each drop settles on top of its column, rolls left when that side offers a strictly lower resting level, otherwise rolls right when that side does, and otherwise stays where it landed. Return the column heights after every drop has been poured.

This repository uses a JSON stdin/stdout adapter so the original function or data-structure task can run in the desktop arena. This short prompt excerpt is linked above; consult the original page for diagrams and additional notes.

## Input

One JSON array containing the function arguments in the listed order. Arrays, matrices, strings, numbers, and null values use JSON syntax.

Function arguments:

- `heights`: integer[]
- `volume`: integer
- `k`: integer

Return type: integer[].

## Output

Print the function result as one compact JSON value. For in-place questions, print the resulting mutated value.

## Constraints

- 1 <= heights.length <= 100
- 0 <= heights[i] <= 99
- 0 <= volume <= 2000
- 0 <= k < heights.length

## Tests

Sample cases match the public examples. Judge cases were generated for this repository from a reference solution and are not LeetCode's private judge data. JSON output must be compact and use the canonical order shown in the expected-output files.
