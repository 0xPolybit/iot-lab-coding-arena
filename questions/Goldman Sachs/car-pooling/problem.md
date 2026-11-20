# Car Pooling

- **LeetCode:** [1094. Car Pooling](https://leetcode.com/problems/car-pooling)
- **Difficulty:** Medium
- **Topics:** Array, Sorting, Heap (Priority Queue), Simulation, Prefix Sum

## Problem

A vehicle drives along a straight route from position 0 towards the east. Each trip describes a group of passengers, where they get in, and where they get out; passengers leave exactly at their destination before anyone boards there. Given the vehicle's capacity, decide whether every trip can be served without ever carrying more than that many passengers at once.

This repository uses a JSON stdin/stdout adapter so the original function or data-structure task can run in the desktop arena. This short prompt excerpt is linked above; consult the original page for diagrams and additional notes.

## Input

One JSON array containing the function arguments in the listed order. Arrays, matrices, strings, numbers, and null values use JSON syntax.

Function arguments:

- `trips`: integer[][]
- `capacity`: integer

Return type: boolean.

## Output

Print the function result as one compact JSON value. For in-place questions, print the resulting mutated value.

## Constraints

- 1 <= trips.length <= 1000
- trips[i].length == 3
- 0 <= from_i < to_i <= 1000
- 1 <= numPassengers_i <= 100
- 1 <= capacity <= 10^5

## Tests

Sample cases match the public examples. Judge cases were generated for this repository from a reference solution and are not LeetCode's private judge data. JSON output must be compact and use the canonical order shown in the expected-output files.
