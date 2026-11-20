# Word Ladder

- **LeetCode:** [127. Word Ladder](https://leetcode.com/problems/word-ladder)
- **Difficulty:** Hard
- **Topics:** Hash Table, String, Breadth-First Search, Bidirectional Search

## Problem

Find the length of the shortest sequence that changes beginWord into endWord, changing one letter at each step. Every intermediate word must come from wordList; return zero if no sequence reaches the end.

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

- 1 <= beginWord.length <= 10
- endWord.length == beginWord.length
- 1 <= wordList.length <= 5000
- wordList[i].length == beginWord.length
- All words contain lowercase English letters.
- beginWord != endWord
- All words in wordList are unique.

## Tests

Sample cases match the public examples. Judge cases were generated for this repository from a reference solution and are not LeetCode's private judge data. JSON output must be compact and use the canonical order shown in the expected-output files.
