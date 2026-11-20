# Word Search II

- **LeetCode:** [212. Word Search II](https://leetcode.com/problems/word-search-ii)
- **Difficulty:** Hard
- **Topics:** Array, String, Backtracking, Trie, Matrix

## Problem

A rectangular board is filled with lowercase letters. Each word may be built by stepping through cells that share an edge, without visiting the same cell twice. Return every word from the given list that can be built this way, in lexicographic order.

This repository uses a JSON stdin/stdout adapter so the original function or data-structure task can run in the desktop arena. This short prompt excerpt is linked above; consult the original page for diagrams and additional notes.

## Input

One JSON array containing the function arguments in the listed order. Arrays, matrices, strings, numbers, and null values use JSON syntax.

Function arguments:

- `board`: character[][]
- `words`: string[]

Return type: string[].

## Output

Print the function result as one compact JSON value. For in-place questions, print the resulting mutated value. Print the found words sorted lexicographically.

## Constraints

- m == board.length
- n == board[i].length
- 1 <= m, n <= 12
- board[i][j] is a lowercase English letter
- 1 <= words.length <= 3 * 10^4
- 1 <= words[i].length <= 10
- words[i] consists of lowercase English letters
- All words in the list are distinct.

## Tests

Sample cases match the public examples. Judge cases were generated for this repository from a reference solution and are not LeetCode's private judge data. JSON output must be compact and use the canonical order shown in the expected-output files.
