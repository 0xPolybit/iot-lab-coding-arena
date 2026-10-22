# Combine Two Tables

- **LeetCode:** [175. Combine Two Tables](https://leetcode.com/problems/combine-two-tables)
- **Difficulty:** Easy
- **Topics:** Database

## Problem

Write a solution to report the first name, last name, city, and state of each person in the Person table.

This repository uses a JSON stdin/stdout adapter so the original function or data-structure task can run in the desktop arena. This short prompt excerpt is linked above; consult the original page for diagrams and additional notes.

## Input

One JSON object with headers and rows fields, matching the table schema shown in the original problem.

The input table schema is `Person`, `Address`.

## Output

Print the result rows as a JSON array. This local adaptation keeps rows in source-table order.

## Constraints

- The full input bounds are maintained on the linked LeetCode page.
- Generated fixtures use valid, small inputs.

## Tests

Sample inputs are adapted from the public examples. Remaining public examples are included as local judge fixtures; no private LeetCode judge data is copied. JSON output must be compact and use the canonical order shown in the expected-output files.
