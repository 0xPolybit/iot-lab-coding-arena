# Count Vowel Strings in Ranges

- **LeetCode:** [2559. Count Vowel Strings in Ranges](https://leetcode.com/problems/count-vowel-strings-in-ranges)
- **Difficulty:** Medium
- **Topics:** Array, String, Prefix Sum

## Problem

A word is a vowel string when its first and last characters are both vowels (a, e, i, o, u); a one-letter vowel word qualifies. Each query pair [left, right] asks how many vowel strings sit inside that inclusive index range of words. Return the answers in query order.

This repository uses a JSON stdin/stdout adapter so the original function or data-structure task can run in the desktop arena. This short prompt excerpt is linked above; consult the original page for diagrams and additional notes.

## Input

One JSON array containing the function arguments in the listed order. Arrays, matrices, strings, numbers, and null values use JSON syntax.

Function arguments:

- `words`: string[]
- `queries`: integer[][]

Return type: integer[].

## Output

Print the function result as one compact JSON value. For in-place questions, print the resulting mutated value.

## Constraints

- 1 <= words.length <= 10^5
- 1 <= words[i].length <= 40
- words[i] contains only lowercase English letters
- The total length of all words is at most 3 * 10^5
- 1 <= queries.length <= 10^5
- 0 <= left <= right < words.length

## Tests

Sample cases match the public examples. Judge cases were generated for this repository from a reference solution and are not LeetCode's private judge data. JSON output must be compact and use the canonical order shown in the expected-output files.
