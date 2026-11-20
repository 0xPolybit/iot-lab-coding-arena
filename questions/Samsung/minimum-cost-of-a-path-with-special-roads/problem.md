# Minimum Cost of a Path With Special Roads

- **LeetCode:** [2662. Minimum Cost of a Path With Special Roads](https://leetcode.com/problems/minimum-cost-of-a-path-with-special-roads)
- **Difficulty:** Medium
- **Topics:** Array, Graph Theory, Heap (Priority Queue), Shortest Path

## Problem

You start at start = [startX, startY] and want to reach target = [targetX, targetY]. Moving between two arbitrary points costs their Manhattan distance. In addition, each special road is directed from one point to another and can be used as often as you like for a fixed cost. Return the cheapest possible total cost to reach the target.

This repository uses a JSON stdin/stdout adapter so the original function or data-structure task can run in the desktop arena. This short prompt excerpt is linked above; consult the original page for diagrams and additional notes.

## Input

One JSON array containing the function arguments in the listed order. Arrays, matrices, strings, numbers, and null values use JSON syntax.

Function arguments:

- `start`: integer[]
- `target`: integer[]
- `specialRoads`: integer[][]

Return type: integer.

## Output

Print the function result as one compact JSON value. For in-place questions, print the resulting mutated value.

## Constraints

- start.length == target.length == 2
- 1 <= startX <= targetX <= 10^5
- 1 <= startY <= targetY <= 10^5
- 1 <= specialRoads.length <= 200
- specialRoads[i].length == 5
- startX <= x1_i, x2_i <= targetX
- startY <= y1_i, y2_i <= targetY
- 1 <= cost_i <= 10^5

## Tests

Sample cases match the public examples. Judge cases were generated for this repository from a reference solution and are not LeetCode's private judge data. JSON output must be compact and use the canonical order shown in the expected-output files.
