# Final Prices With a Special Discount in a Shop

- **LeetCode:** [1475. Final Prices With a Special Discount in a Shop](https://leetcode.com/problems/final-prices-with-a-special-discount-in-a-shop)
- **Difficulty:** Easy
- **Topics:** Array, Stack, Monotonic Stack

## Problem

Each item in a shop has a price. When you buy item i, you get a discount equal to the price of the first later item whose price is less than or equal to prices[i], or no discount if no such item exists. Return the final price of every item. A monotonic stack finds all the next smaller or equal prices in one pass.

This repository uses a JSON stdin/stdout adapter so the original function or data-structure task can run in the desktop arena. This short prompt excerpt is linked above; consult the original page for diagrams and additional notes.

## Input

One JSON array containing the function arguments in the listed order. Arrays, matrices, strings, numbers, and null values use JSON syntax.

Function arguments:

- `prices`: integer[]

Return type: integer[].

## Output

Print the function result as one compact JSON value. For in-place questions, print the resulting mutated value.

## Constraints

- `1 <= prices.length <= 500`
- `1 <= prices[i] <= 1000`

## Tests

Sample cases match the public examples. Judge cases were generated for this repository from a reference solution and are not LeetCode's private judge data. JSON output must be compact and use the canonical order shown in the expected-output files.
