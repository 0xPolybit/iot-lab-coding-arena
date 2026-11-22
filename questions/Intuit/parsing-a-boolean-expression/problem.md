# Parsing A Boolean Expression

- **LeetCode:** [1106. Parsing A Boolean Expression](https://leetcode.com/problems/parsing-a-boolean-expression)
- **Difficulty:** Hard
- **Topics:** String, Stack, Recursion
- **Method:** `parseBoolExpr`

## Problem

A valid expression is one of the following: t (true), f (false), !(x) (the logical NOT of one expression), &(x, y, ...) (the logical AND of one or more expressions), or |(x, y, ...) (the logical OR of one or more expressions). Evaluate the given expression and return its boolean value. The expression is guaranteed to be valid.

This repository uses a JSON stdin/stdout adapter so the original function or data-structure task can run in the desktop arena. This short prompt excerpt is linked above; consult the original page for diagrams and additional notes.

## Input

One JSON array containing the function arguments in the listed order. Arrays, matrices, strings, numbers, and null values use JSON syntax.

Function arguments:

- `expression`: string

Return type: boolean.

## Output

Print the function result as one compact JSON value. For in-place questions, print the resulting mutated value.

## Constraints

- 1 <= expression.length <= 2 * 10^4
- expression contains only the characters ( ) & | ! t f and ,
- The expression is valid.

## Tests

Sample cases match the public examples. Judge cases were generated for this repository from a reference solution and are not LeetCode's private judge data. JSON output must be compact and use the canonical order shown in the expected-output files.
