# Number of Valid Words in a Sentence

- **LeetCode:** [2047. Number of Valid Words in a Sentence](https://leetcode.com/problems/number-of-valid-words-in-a-sentence)
- **Difficulty:** Easy
- **Topics:** String

## Problem

A sentence is split into tokens on whitespace. A token counts as a valid word when it has only lowercase letters, at most one hyphen placed between letters, no digits, and at most one punctuation mark from ! . , at its very end. Return how many valid words the sentence contains.

This repository uses a JSON stdin/stdout adapter so the original function or data-structure task can run in the desktop arena. This short prompt excerpt is linked above; consult the original page for diagrams and additional notes.

## Input

One JSON array containing the function arguments in the listed order. Arrays, matrices, strings, numbers, and null values use JSON syntax.

Function arguments:

- `sentence`: string

Return type: integer.

## Output

Print the function result as one compact JSON value. For in-place questions, print the resulting mutated value.

## Constraints

- 1 <= sentence.length <= 1000
- The sentence contains lowercase English letters, digits, spaces, hyphens, and the punctuation marks ! . ,
- Tokens are separated by one or more spaces.

## Tests

Sample cases match the public examples. Judge cases were generated for this repository from a reference solution and are not LeetCode's private judge data. JSON output must be compact and use the canonical order shown in the expected-output files.
