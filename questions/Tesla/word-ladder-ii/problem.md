# Word Ladder II

- **LeetCode:** [126. Word Ladder II](https://leetcode.com/problems/word-ladder-ii)
- **Difficulty:** Hard
- **Topics:** Hash Table, String, Backtracking, Breadth-First Search, Bidirectional Search

## Problem

Starting from beginWord, change one letter at a time while staying inside the dictionary until you reach endWord. Return all transformation sequences of minimum length, with the words inside each sequence in order, and the sequences sorted lexicographically.

This repository uses a JSON stdin/stdout adapter so the original function or data-structure task can run in the desktop arena. This short prompt excerpt is linked above; consult the original page for diagrams and additional notes.

## Input

One JSON array containing the function arguments in the listed order. Arrays, matrices, strings, numbers, and null values use JSON syntax.

Function arguments:

- `beginWord`: string
- `endWord`: string
- `wordList`: string[]

Return type: string[][].

## Output

Print the function result as one compact JSON value. For in-place questions, print the resulting mutated value.

Sort the sequences lexicographically; each sequence starts with `beginWord` and ends with `endWord`.

## Constraints

- `1 <= beginWord.length <= 5`
- `endWord.length == beginWord.length`
- `1 <= wordList.length <= 500`
- `wordList[i].length == beginWord.length`
- All words consist of lowercase English letters.
- `beginWord != endWord`
- The words in `wordList` are unique.
- The total number of shortest sequences is at most 10^5.

## Tests

Sample cases match the public examples. Judge cases were generated for this repository from a reference solution and are not LeetCode's private judge data. JSON output must be compact and use the canonical order shown in the expected-output files.
