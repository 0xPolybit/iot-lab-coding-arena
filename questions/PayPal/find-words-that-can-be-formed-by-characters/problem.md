# Find Words That Can Be Formed by Characters

- **LeetCode:** [1160. Find Words That Can Be Formed by Characters](https://leetcode.com/problems/find-words-that-can-be-formed-by-characters)
- **Difficulty:** Easy
- **Topics:** Array, Hash Table, String, Counting

## Problem

You are given a list of words and a multiset of available letters, supplied as the string chars. A word is good when it uses no letter more times than chars supplies it, so every available letter is spent at most once per word. Return the total number of characters across all good words.

This repository uses a JSON stdin/stdout adapter so the original function or data-structure task can run in the desktop arena. This short prompt excerpt is linked above; consult the original page for diagrams and additional notes.

## Input

One JSON array containing the function arguments in the listed order. Arrays, matrices, strings, numbers, and null values use JSON syntax.

Function arguments:

- `words`: string[]
- `chars`: string

Return type: integer.

## Output

Print the function result as one compact JSON value. For in-place questions, print the resulting mutated value.

## Constraints

- 1 <= words.length <= 1000
- 1 <= words[i].length <= 100
- 1 <= chars.length <= 100
- words[i] and chars contain only lowercase English letters

## Tests

Sample cases match the public examples. Judge cases were generated for this repository from a reference solution and are not LeetCode's private judge data. JSON output must be compact and use the canonical order shown in the expected-output files.
