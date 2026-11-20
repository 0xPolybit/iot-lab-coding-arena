# Maximum Candies You Can Get from Boxes

- **LeetCode:** [1298. Maximum Candies You Can Get from Boxes](https://leetcode.com/problems/maximum-candies-you-can-get-from-boxes)
- **Difficulty:** Hard
- **Topics:** Array, Breadth-First Search, Graph Theory

## Problem

Boxes are lined up and each one is either already open or locked. A box holds some candies, may contain keys that open other boxes, and may contain further boxes. You start holding a set of boxes, and you may open any box you hold that is open or that you have a key for, collect its candies, and add everything inside it. Return the total number of candies you can collect.

This repository uses a JSON stdin/stdout adapter so the original function or data-structure task can run in the desktop arena. This short prompt excerpt is linked above; consult the original page for diagrams and additional notes.

## Input

One JSON array containing the function arguments in the listed order. Arrays, matrices, strings, numbers, and null values use JSON syntax.

Function arguments:

- `status`: integer[]
- `candies`: integer[]
- `keys`: integer[][]
- `containedBoxes`: integer[][]
- `initialBoxes`: integer[]

Return type: integer.

## Output

Print the function result as one compact JSON value. For in-place questions, print the resulting mutated value.

## Constraints

- n == status.length == candies.length == keys.length == containedBoxes.length
- 1 <= n <= 1000
- 1 <= candies[i] <= 1000
- 0 <= keys[i].length <= n
- 0 <= containedBoxes[i].length <= n
- 0 <= initialBoxes.length <= n
- 0 <= keys[i][j], containedBoxes[i][j] < n
- status[i] is 0 for a locked box and 1 for an open box
- the values inside keys[i], inside containedBoxes[i], and inside initialBoxes are distinct
- each box is contained in at most one other box

## Tests

Sample cases match the public examples. Judge cases were generated for this repository from a reference solution and are not LeetCode's private judge data. JSON output must be compact and use the canonical order shown in the expected-output files.
