# Count the Number of Vowel Strings in Range

- **LeetCode:** [2586. Count the Number of Vowel Strings in Range](https://leetcode.com/problems/count-the-number-of-vowel-strings-in-range)
- **Difficulty:** Easy
- **Topics:** Array, String, Counting

## Problem

A word counts as a vowel string when its first and last characters are both vowels (a, e, i, o, u); a single-letter vowel word qualifies. Count the vowel strings among the indices from left through right inclusive.

This repository uses a JSON stdin/stdout adapter so the original function or data-structure task can run in the desktop arena. This short prompt excerpt is linked above; consult the original page for diagrams and additional notes.

## Input

One JSON array containing the function arguments in the listed order. Arrays, matrices, strings, numbers, and null values use JSON syntax.

Function arguments:

- `words`: string[]
- `left`: integer
- `right`: integer

Return type: integer.

## Output

Print the function result as one compact JSON value. For in-place questions, print the resulting mutated value.

## Constraints

- 1 <= words.length <= 1000
- 1 <= words[i].length <= 10
- words[i] contains only lowercase English letters
- 0 <= left <= right < words.length

## Tests

Sample cases match the public examples. Judge cases were generated for this repository from a reference solution and are not LeetCode's private judge data. JSON output must be compact and use the canonical order shown in the expected-output files.
