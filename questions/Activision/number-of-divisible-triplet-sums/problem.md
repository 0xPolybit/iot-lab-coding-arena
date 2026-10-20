# Number of Divisible Triplet Sums

- **LeetCode:** [2964. Number of Divisible Triplet Sums](https://leetcode.com/problems/number-of-divisible-triplet-sums/)
- **Difficulty:** Medium
- **Topics:** Array, Hash Table

## Problem

Given an integer array `nums` and a positive divisor `d`, count the index triples `(i, j, k)` satisfying `i < j < k` for which the sum `nums[i] + nums[j] + nums[k]` is divisible by `d`. Count index triples, so equal values at different positions still represent different choices.

The original LeetCode problem is premium-gated. This concise paraphrase and the constraints below follow the public problem metadata and problem references; see the linked page for canonical content.

## Input

- The first line contains two integers: `n d`, where `n` is the number of values and `d` is the divisor.
- The second line contains `n` space-separated integers, the elements of `nums`.

## Output

Print the number of valid index triples on one line.

## Constraints

- `1 <= n <= 1000`
- `1 <= nums[i] <= 1,000,000,000`
- `1 <= d <= 1,000,000,000`

## Tests

Repository-generated cases use the input format above. They include sample files `sample-01.in/.out` through `sample-03.in/.out` and judge files `judge-01.in/.out` through `judge-05.in/.out`.
