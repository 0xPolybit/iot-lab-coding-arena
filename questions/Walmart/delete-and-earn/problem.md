# Delete and Earn

- **LeetCode:** [740. Delete and Earn](https://leetcode.com/problems/delete-and-earn)
- **Difficulty:** Medium
- **Topics:** Array, Hash Table, Dynamic Programming

## Problem

When you pick a value x from the array you earn x points, but every remaining occurrence of x-1 and x+1 is removed and can never be picked. Picks are iterative, so deletions can cascade. Return the maximum total score achievable.

This repository uses a JSON stdin/stdout adapter so the original function or data-structure task can run in the desktop arena. This short prompt excerpt is linked above; consult the original page for diagrams and additional notes.

## Input

One JSON array containing the function arguments in the listed order. Arrays, matrices, strings, numbers, and null values use JSON syntax.

Function arguments:

- `nums`: integer[]

Return type: integer.

## Output

Print the function result as one compact JSON value. For in-place questions, print the resulting mutated value.

## Constraints

- 1 <= nums.length <= 2 * 10^4
- 1 <= nums[i] <= 10^4

## Tests

Sample cases match the public examples. Judge cases were generated for this repository from a reference solution and are not LeetCode's private judge data. JSON output must be compact and use the canonical order shown in the expected-output files.
