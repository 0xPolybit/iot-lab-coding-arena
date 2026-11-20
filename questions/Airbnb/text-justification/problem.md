# Text Justification

- **LeetCode:** [68. Text Justification](https://leetcode.com/problems/text-justification)
- **Difficulty:** Hard
- **Topics:** Array, String, Simulation

## Problem

Given a list of words and a maximum line width, pack the words into lines greedily, always putting as many words on a line as will fit. A line holding several words is fully justified: the extra spaces are spread as evenly as possible between the words, with any leftover spaces going into the leftmost gaps. The final line and any line holding a single word are left justified, and every line must be exactly as wide as the limit.

This repository uses a JSON stdin/stdout adapter so the original function or data-structure task can run in the desktop arena. This short prompt excerpt is linked above; consult the original page for diagrams and additional notes.

## Input

One JSON array containing the function arguments in the listed order. Arrays, matrices, strings, numbers, and null values use JSON syntax.

Function arguments:

- `words`: string[]
- `maxWidth`: integer

Return type: string[].

## Output

Print the function result as one compact JSON value. For in-place questions, print the resulting mutated value.

## Constraints

- 1 <= words.length <= 300
- 1 <= words[i].length <= 20
- words[i] contains only English letters and symbols, never a space
- 1 <= maxWidth <= 100
- words[i].length <= maxWidth

## Tests

Sample cases match the public examples. Judge cases were generated for this repository from a reference solution and are not LeetCode's private judge data. JSON output must be compact and use the canonical order shown in the expected-output files.
