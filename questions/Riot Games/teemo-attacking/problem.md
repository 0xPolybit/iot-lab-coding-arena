# Teemo Attacking

- **LeetCode:** [495. Teemo Attacking](https://leetcode.com/problems/teemo-attacking/)
- **Difficulty:** Easy
- **Topics:** Array, Simulation

## Problem

An attack at second `t` poisons the target for `duration` seconds, covering the inclusive seconds from `t` through `t + duration - 1`. A later attack can overlap an existing poison interval. Given the non-decreasing attack times, count the total number of distinct seconds during which the target is poisoned. A duration of zero poisons no seconds.

This is a concise paraphrase; see LeetCode for the canonical statement.

## Input

- The first line contains `n duration`.
- The second line contains `n` non-decreasing attack times.

## Output

Print the total number of poisoned seconds on one line.

## Constraints

- `1 <= n <= 10,000`
- `0 <= timeSeries[i] <= 10,000,000`
- `0 <= duration <= 10,000,000`
- `timeSeries` is sorted in non-decreasing order.

## Tests

Generated cases: sample files `sample-01.in/.out` through `sample-03.in/.out`; judge files `judge-01.in/.out` through `judge-04.in/.out`.
