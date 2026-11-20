# Contains Duplicate III

- **LeetCode:** [220. Contains Duplicate III](https://leetcode.com/problems/contains-duplicate-iii)
- **Difficulty:** Hard
- **Topics:** Array, Sliding Window, Sorting, Bucket Sort, Ordered Set

## Problem

Determine whether two different positions are close enough both by index and by value. Return true when their index distance is at most indexDiff and their values differ by at most valueDiff; otherwise return false.

This repository uses a JSON stdin/stdout adapter so the original function or data-structure task can run in the desktop arena. This short prompt excerpt is linked above; consult the original page for diagrams and additional notes.

## Input

One JSON array containing the function arguments in the listed order. Arrays, matrices, strings, numbers, and null values use JSON syntax.

Function arguments:

- `nums`: integer[]
- `indexDiff`: integer
- `valueDiff`: integer

Return type: boolean.

## Output

Print the function result as one compact JSON value. For in-place questions, print the resulting mutated value.

## Constraints

- 2 <= nums.length <= 10^5
- -10^9 <= nums[i] <= 10^9
- 1 <= indexDiff <= nums.length
- 0 <= valueDiff <= 10^9

## Tests

Sample cases match the public examples. Judge cases were generated for this repository from a reference solution and are not LeetCode's private judge data. JSON output must be compact and use the canonical order shown in the expected-output files.
