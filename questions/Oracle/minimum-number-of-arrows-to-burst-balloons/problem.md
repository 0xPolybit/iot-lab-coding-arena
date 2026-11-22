# Minimum Number of Arrows to Burst Balloons

- **LeetCode:** [452. Minimum Number of Arrows to Burst Balloons](https://leetcode.com/problems/minimum-number-of-arrows-to-burst-balloons)
- **Difficulty:** Medium
- **Topics:** Array, Greedy, Sorting
- **Method:** `findMinArrowShots`

## Problem

Each balloon is a horizontal interval [xstart, xend] on the x-axis. An arrow shot straight up from position x bursts every balloon whose interval contains x, and it keeps flying upward forever. There is no limit on the number of arrows. Return the smallest number of arrows that bursts every balloon.

This repository uses a JSON stdin/stdout adapter so the original function or data-structure task can run in the desktop arena. This short prompt excerpt is linked above; consult the original page for diagrams and additional notes.

## Input

One JSON array containing the function arguments in the listed order. Arrays, matrices, strings, numbers, and null values use JSON syntax.

Function arguments:

- `points`: integer[][]

Return type: integer.

## Output

Print the function result as one compact JSON value. For in-place questions, print the resulting mutated value.

## Constraints

- 1 <= points.length <= 10^5
- points[i].length == 2
- -2^31 <= xstart < xend <= 2^31 - 1

## Tests

Sample cases match the public examples. Judge cases were generated for this repository from a reference solution and are not LeetCode's private judge data. JSON output must be compact and use the canonical order shown in the expected-output files.
