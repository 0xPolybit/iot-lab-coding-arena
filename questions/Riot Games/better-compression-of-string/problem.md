# Better Compression of String

- **LeetCode:** [3167. Better Compression of String](https://leetcode.com/problems/better-compression-of-string/)
- **Difficulty:** Medium
- **Topics:** Hash Table, String, Sorting, Counting

## Problem

The input encodes letter counts as consecutive lowercase-letter and positive-integer pairs. Multiple pairs may describe the same letter. Combine the counts for each letter, then return one pair per present letter, ordered alphabetically.

This concise paraphrase follows the public problem reference. The original LeetCode page is premium-gated; consult it for canonical wording and updates.

## Input

One line containing the compressed string, with no spaces.

## Output

Print each present lowercase letter once in alphabetical order, followed by its combined decimal count, on one line. Keep the count even when it is `1`.

## Constraints

- `1 <= compressed.length <= 60,000`
- The string contains lowercase English letters and digits.
- It is a valid sequence where each letter is followed by a positive count.
- Each encoded count is from `1` to `10,000` and has no leading zeroes.

## Tests

Generated aggregation, ordering, and multi-digit-count cases are in `sample-01.in/.out` through `sample-03.in/.out` and `judge-01.in/.out` through `judge-04.in/.out`.
