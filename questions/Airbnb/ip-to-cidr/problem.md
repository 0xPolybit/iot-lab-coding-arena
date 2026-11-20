# IP to CIDR

- **LeetCode:** [751. IP to CIDR](https://leetcode.com/problems/ip-to-cidr)
- **Difficulty:** Medium
- **Topics:** String, Bit Manipulation

## Problem

Starting from an IPv4 address, cover the next n consecutive addresses with as few CIDR blocks as possible. A block is written as an address, a slash, and the number of leading bits shared by every address inside the block. Return the blocks in increasing address order.

This repository uses a JSON stdin/stdout adapter so the original function or data-structure task can run in the desktop arena. This short prompt excerpt is linked above; consult the original page for diagrams and additional notes.

## Input

One JSON array containing the function arguments in the listed order. Arrays, matrices, strings, numbers, and null values use JSON syntax.

Function arguments:

- `ip`: string
- `n`: integer

Return type: string[].

## Output

Print the function result as one compact JSON value. For in-place questions, print the resulting mutated value.

## Constraints

- ip is a valid IPv4 address
- 1 <= n <= 1000
- ip + n - 1 is a valid IPv4 address

## Tests

Sample cases match the public examples. Judge cases were generated for this repository from a reference solution and are not LeetCode's private judge data. JSON output must be compact and use the canonical order shown in the expected-output files.
