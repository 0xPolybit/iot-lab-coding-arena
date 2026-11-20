# Word Ladder II

- **LeetCode:** [126. Word Ladder II](https://leetcode.com/problems/word-ladder-ii)
- **Difficulty:** Hard
- **Topics:** Hash Table, String, Backtracking, Breadth-First Search

## Problem

Transform a start word into an end word one letter at a time, where every intermediate word must appear in the dictionary and adjacent words differ in exactly one position. Return every shortest transformation sequence. Sequences are listed in lexicographic order, with no duplicates.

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

## Constraints

- 1 <= beginWord.length <= 5
- endWord.length == beginWord.length
- 1 <= wordList.length <= 500
- All words have the same length, contain lowercase English letters, and are unique.
- beginWord != endWord
- The total number of words across all shortest sequences does not exceed 10^5.

## Tests

Sample cases match the public examples. Judge cases were generated for this repository from a reference solution and are not LeetCode's private judge data. JSON output must be compact and use the canonical order shown in the expected-output files.
