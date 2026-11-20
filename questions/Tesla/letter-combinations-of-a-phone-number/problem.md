# Letter Combinations of a Phone Number

- **LeetCode:** [17. Letter Combinations of a Phone Number](https://leetcode.com/problems/letter-combinations-of-a-phone-number)
- **Difficulty:** Medium
- **Topics:** Hash Table, String, Backtracking

## Problem

A string of digits from 2 to 9 is given. Using the standard telephone keypad mapping, list every letter string the digits could stand for.

This repository uses a JSON stdin/stdout adapter so the original function or data-structure task can run in the desktop arena. This short prompt excerpt is linked above; consult the original page for diagrams and additional notes.

## Input

One JSON array containing the function arguments in the listed order. Arrays, matrices, strings, numbers, and null values use JSON syntax.

Function arguments:

- `digits`: string

Return type: string[].

## Output

Print the function result as one compact JSON value. For in-place questions, print the resulting mutated value.

List the combinations by expanding digits left to right, taking each digit's letters in keypad order (`abc`, `def`, `ghi`, `jkl`, `mno`, `pqrs`, `tuv`, `wxyz`), as in the example.

## Constraints

- `1 <= digits.length <= 4`
- `digits[i]` is a digit between `'2'` and `'9'`.

## Tests

Sample cases match the public examples. Judge cases were generated for this repository from a reference solution and are not LeetCode's private judge data. JSON output must be compact and use the canonical order shown in the expected-output files.
