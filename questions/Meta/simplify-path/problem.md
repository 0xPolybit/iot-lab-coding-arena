# Simplify Path

- **LeetCode:** [71. Simplify Path](https://leetcode.com/problems/simplify-path)
- **Difficulty:** Medium
- **Topics:** String, Stack

## Problem

Canonicalize an absolute Unix path by collapsing repeated separators and removing current-directory markers. Parent-directory markers move up one directory unless the path is already at the root; names containing three or more dots remain ordinary names.

This repository uses a JSON stdin/stdout adapter so the original function or data-structure task can run in the desktop arena. This short prompt excerpt is linked above; consult the original page for diagrams and additional notes.

## Input

One JSON array containing the function arguments in the listed order. Arrays, matrices, strings, numbers, and null values use JSON syntax.

Function arguments:

- `path`: string

Return type: string.

## Output

Print the function result as one compact JSON value. For in-place questions, print the resulting mutated value.

## Constraints

- The path length is between 1 and 3000.
- The path uses English letters, digits, periods, slashes, or underscores.
- The input is a valid absolute Unix path.

## Tests

Sample cases match the public examples. Judge cases were generated for this repository from a reference solution and are not LeetCode's private judge data. JSON output must be compact and use the canonical order shown in the expected-output files.
