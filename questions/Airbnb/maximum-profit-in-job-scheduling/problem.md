# Maximum Profit in Job Scheduling

- **LeetCode:** [1235. Maximum Profit in Job Scheduling](https://leetcode.com/problems/maximum-profit-in-job-scheduling)
- **Difficulty:** Hard
- **Topics:** Array, Binary Search, Dynamic Programming, Sorting

## Problem

You are given a set of jobs, each with a start time, an end time and a profit. Choose a subset of jobs that do not overlap in time so that the total profit is as large as possible. A job that ends at time t may be followed by a job that starts exactly at t. Return the best total profit obtainable.

This repository uses a JSON stdin/stdout adapter so the original function or data-structure task can run in the desktop arena. This short prompt excerpt is linked above; consult the original page for diagrams and additional notes.

## Input

One JSON array containing the function arguments in the listed order. Arrays, matrices, strings, numbers, and null values use JSON syntax.

Function arguments:

- `startTime`: integer[]
- `endTime`: integer[]
- `profit`: integer[]

Return type: integer.

## Output

Print the function result as one compact JSON value. For in-place questions, print the resulting mutated value.

## Constraints

- 1 <= startTime.length == endTime.length == profit.length <= 5 * 10^4
- 1 <= startTime[i] < endTime[i] <= 10^9
- 1 <= profit[i] <= 10^4

## Tests

Sample cases match the public examples. Judge cases were generated for this repository from a reference solution and are not LeetCode's private judge data. JSON output must be compact and use the canonical order shown in the expected-output files.
