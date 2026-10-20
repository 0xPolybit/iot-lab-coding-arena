# Reformat Phone Number

- **LeetCode:** [1694. Reformat Phone Number](https://leetcode.com/problems/reformat-phone-number/)
- **Difficulty:** Easy
- **Topics:** String

## Problem

Given a phone-number string containing digits, spaces, and hyphens, remove the separators and format the remaining digits from left to right. Use groups of three while more than four digits remain. Format the final two, three, or four digits as a group of two, a group of three, or two groups of two, respectively. Join every group with a hyphen. The result must not contain a one-digit group.

This statement is a concise paraphrase. See LeetCode for the canonical wording.

## Input

One line containing the phone-number string. The line may contain spaces and hyphens. It contains at least two digits.

## Output

Print the reformatted phone number on one line.

## Constraints

- The input line has between 2 and 100 characters.
- Every character is a digit, a space, or a hyphen.
- At least two digits are present.

## Tests

Repository-generated sample cases are in `sample-01.in/.out` through `sample-03.in/.out`. Additional boundary and grouping cases are in `judge-01.in/.out` through `judge-04.in/.out`.
