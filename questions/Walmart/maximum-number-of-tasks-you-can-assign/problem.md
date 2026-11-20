# Maximum Number of Tasks You Can Assign

- **LeetCode:** [2071. Maximum Number of Tasks You Can Assign](https://leetcode.com/problems/maximum-number-of-tasks-you-can-assign)
- **Difficulty:** Hard
- **Topics:** Array, Two Pointers, Binary Search, Greedy, Queue, Sorting, Monotonic Queue

## Problem

Each worker can finish a task when their strength is at least the task's requirement. A worker takes at most one task, and up to a fixed number of workers may each add a bonus to their strength once by taking a pill. Return the maximum number of tasks that can be completed.

This repository uses a JSON stdin/stdout adapter so the original function or data-structure task can run in the desktop arena. This short prompt excerpt is linked above; consult the original page for diagrams and additional notes.

## Input

One JSON array containing the function arguments in the listed order. Arrays, matrices, strings, numbers, and null values use JSON syntax.

Function arguments:

- `tasks`: integer[]
- `workers`: integer[]
- `pills`: integer
- `strength`: integer

Return type: integer.

## Output

Print the function result as one compact JSON value. For in-place questions, print the resulting mutated value.

## Constraints

- 1 <= tasks.length, workers.length <= 5 * 10^4
- 0 <= pills <= workers.length
- 0 <= tasks[i], workers[j], strength <= 10^9

## Tests

Sample cases match the public examples. Judge cases were generated for this repository from a reference solution and are not LeetCode's private judge data. JSON output must be compact and use the canonical order shown in the expected-output files.
