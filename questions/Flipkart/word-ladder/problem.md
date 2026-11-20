# Word Ladder

- **LeetCode:** [127. Word Ladder](https://leetcode.com/problems/word-ladder)
- **Difficulty:** Hard
- **Topics:** Hash Table, String, Breadth-First Search, Bidirectional Search

## Problem

Given beginWord, endWord, and a dictionary, find the number of words in the shortest transformation sequence from beginWord to endWord. Consecutive words must differ in exactly one letter, every intermediate word must belong to the dictionary, and beginWord itself does not have to be in it. Return 0 when no sequence exists.

This repository uses a JSON stdin/stdout adapter so the original function or data-structure task can run in the desktop arena. This short prompt excerpt is linked above; consult the original page for diagrams and additional notes.

## Input

One JSON array containing the function arguments in the listed order. Arrays, matrices, strings, numbers, and null values use JSON syntax.

Function arguments:

- `beginWord`: string
- `endWord`: string
- `wordList`: string[]

Return type: integer.

## Output

Print the function result as one compact JSON value. For in-place questions, print the resulting mutated value.

## Constraints

- 1 <= beginWord.length <= 10
- endWord.length == beginWord.length
- 1 <= wordList.length <= 5000
- wordList[i].length == beginWord.length
- beginWord, endWord, and wordList[i] consist of lowercase English letters
- beginWord != endWord
- All the words in wordList are unique

## Tests

Sample cases match the public examples. Judge cases were generated for this repository from a reference solution and are not LeetCode's private judge data. JSON output must be compact and use the canonical order shown in the expected-output files.
