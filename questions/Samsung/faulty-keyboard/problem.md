# Faulty Keyboard

- **LeetCode:** [2810. Faulty Keyboard](https://leetcode.com/problems/faulty-keyboard)
- **Difficulty:** Easy
- **Topics:** String, Simulation

## Problem

A laptop keyboard reverses everything typed so far whenever the letter 'i' is pressed, while every other letter is simply appended to the end. Given the characters that were typed in order, return the text that remains on the screen.

This repository uses a JSON stdin/stdout adapter so the original function or data-structure task can run in the desktop arena. This short prompt excerpt is linked above; consult the original page for diagrams and additional notes.

## Input

One JSON array containing the function arguments in the listed order. Arrays, matrices, strings, numbers, and null values use JSON syntax.

Function arguments:

- `s`: string

Return type: string.

## Output

Print the function result as one compact JSON value. For in-place questions, print the resulting mutated value.

## Constraints

- 1 <= s.length <= 100
- s consists of lowercase English letters.
- s[0] != 'i'

## Tests

Sample cases match the public examples. Judge cases were generated for this repository from a reference solution and are not LeetCode's private judge data. JSON output must be compact and use the canonical order shown in the expected-output files.
