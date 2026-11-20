# Asteroid Collision

- **LeetCode:** [735. Asteroid Collision](https://leetcode.com/problems/asteroid-collision)
- **Difficulty:** Medium
- **Topics:** Array, Stack, Simulation

## Problem

A row of asteroids moves at equal speed; the sign gives the direction and the magnitude gives the size. When a right-moving asteroid meets a left-moving one, the smaller explodes, and both explode when equal. Return the asteroids left after all collisions.

This repository uses a JSON stdin/stdout adapter so the original function or data-structure task can run in the desktop arena. This short prompt excerpt is linked above; consult the original page for diagrams and additional notes.

## Input

One JSON array containing the function arguments in the listed order. Arrays, matrices, strings, numbers, and null values use JSON syntax.

Function arguments:

- `asteroids`: integer[]

Return type: integer[].

## Output

Print the function result as one compact JSON value. For in-place questions, print the resulting mutated value.

## Constraints

- 2 <= asteroids.length <= 10000
- -1000 <= asteroids[i] <= 1000
- asteroids[i] != 0

## Tests

Sample cases match the public examples. Judge cases were generated for this repository from a reference solution and are not LeetCode's private judge data. JSON output must be compact and use the canonical order shown in the expected-output files.
