# Word Ladder

- **LeetCode:** [127. Word Ladder](https://leetcode.com/problems/word-ladder)
- **Difficulty:** Hard
- **Topics:** Hash Table, String, Breadth-First Search, Bidirectional Search

## Problem

Find the number of words in a shortest transformation from beginWord to endWord, changing one letter at a time. Every intermediate word, including endWord, must be in wordList; return zero if no path exists.

This repository uses a JSON stdin/stdout adapter so the original function or data-structure task can run in the desktop arena. This short prompt excerpt is linked above; consult the original page for diagrams and additional notes.

## Input

One JSON array containing the function arguments in the listed order. Arrays, matrices, strings, numbers, and null values use JSON syntax.

Function arguments:

- `beginWord`: string
- `endWord`: string
- `wordList`: string[]

Return type: integer

## Output

Print the function result as one compact JSON value. For in-place questions, print the resulting mutated value.

## Constraints

- beginWord has 1 to 10 lowercase English letters.
- endWord has the same length as beginWord.
- wordList contains 1 to 5000 unique lowercase words of that length.
- beginWord and endWord are different.

## Tests

Sample cases match the public examples. Judge cases were generated for this repository from a reference solution and are not LeetCode's private judge data. JSON output must be compact and use the canonical order shown in the expected-output files.
