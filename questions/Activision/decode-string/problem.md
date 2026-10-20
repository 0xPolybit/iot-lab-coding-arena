# Decode String

- **LeetCode:** [394. Decode String](https://leetcode.com/problems/decode-string/)
- **Difficulty:** Medium
- **Topics:** String, Stack, Recursion

## Problem

Decode an encoded string. A segment of the form `k[text]` means that `text` is repeated `k` times; segments may be nested and adjacent, and literal letters outside brackets remain in order. Return the fully expanded string.

Inputs are guaranteed to follow the encoding grammar described here. This statement is a concise paraphrase; see LeetCode for the canonical wording.

## Input

One line containing the encoded string, with no spaces.

## Output

Print the decoded string on one line.

## Constraints

- The encoded string has between 1 and 30 characters.
- It contains lowercase English letters, decimal digits, and square brackets.
- The encoding is valid, each repeat count is from 1 to 300, and digits appear only in repeat counts.
- The decoded result has at most 100,000 characters.

## Tests

Repository-generated nested and repeated cases are in `sample-01.in/.out` through `sample-03.in/.out` and `judge-01.in/.out` through `judge-04.in/.out`.
