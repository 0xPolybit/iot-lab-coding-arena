# Stone Game IX

- **LeetCode:** [2029. Stone Game IX](https://leetcode.com/problems/stone-game-ix)
- **Difficulty:** Medium
- **Topics:** Array, Math, Greedy, Minimax, Counting, Game Theory, Nim Game, Zero-Sum Game

## Problem

Alice and Bob take turns removing one stone from a row, with Alice moving first. A player loses immediately if the sum of every stone removed so far is divisible by 3, and Bob also wins if the row becomes empty without anyone losing on that move. Both play optimally. Return true when Alice can force a win.

This repository uses a JSON stdin/stdout adapter so the original function or data-structure task can run in the desktop arena. This short prompt excerpt is linked above; consult the original page for diagrams and additional notes.

## Input

One JSON array containing the function arguments in the listed order. Arrays, matrices, strings, numbers, and null values use JSON syntax.

Function arguments:

- `stones`: integer[]

Return type: boolean.

## Output

Print the function result as one compact JSON value. For in-place questions, print the resulting mutated value.

## Constraints

- 1 <= stones.length <= 10^5
- 1 <= stones[i] <= 10^4

## Tests

Sample cases match the public examples. Judge cases were generated for this repository from a reference solution and are not LeetCode's private judge data. JSON output must be compact and use the canonical order shown in the expected-output files.
