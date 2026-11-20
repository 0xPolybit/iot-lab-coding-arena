# Fraction to Recurring Decimal

- **LeetCode:** [166. Fraction to Recurring Decimal](https://leetcode.com/problems/fraction-to-recurring-decimal)
- **Difficulty:** Medium
- **Topics:** Hash Table, Math, String

## Problem

Given a numerator and a nonzero denominator, produce the decimal expansion of the fraction as a string. When the fractional digits eventually repeat, enclose the repeating block in parentheses and stop as soon as a remainder repeats. A terminating decimal is written plainly, an integer result has no decimal point, and negative results carry a leading minus sign.

This repository uses a JSON stdin/stdout adapter so the original function or data-structure task can run in the desktop arena. This short prompt excerpt is linked above; consult the original page for diagrams and additional notes.

## Input

One JSON array containing the function arguments in the listed order. Arrays, matrices, strings, numbers, and null values use JSON syntax.

Function arguments:

- `numerator`: integer
- `denominator`: integer

Return type: string.

## Output

Print the function result as one compact JSON value. For in-place questions, print the resulting mutated value.

## Constraints

- -2^31 <= numerator, denominator <= 2^31 - 1
- denominator != 0

## Tests

Sample cases match the public examples. Judge cases were generated for this repository from a reference solution and are not LeetCode's private judge data. JSON output must be compact and use the canonical order shown in the expected-output files.
