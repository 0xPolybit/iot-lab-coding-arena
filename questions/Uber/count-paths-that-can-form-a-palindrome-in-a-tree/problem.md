# Count Paths That Can Form a Palindrome in a Tree

- **LeetCode:** [2791. Count Paths That Can Form a Palindrome in a Tree](https://leetcode.com/problems/count-paths-that-can-form-a-palindrome-in-a-tree)
- **Difficulty:** Hard
- **Topics:** Hash Table, Bit Manipulation, Tree, Depth-First Search

## Problem

A rooted tree on n nodes is described by a parent array, and each edge carries the letter s[i] of the child node i. Count pairs of nodes u < v whose path letters can be rearranged into a palindrome. Such a rearrangement is possible exactly when at most one letter has an odd count on the path. Here parent[0] is -1 and s[i] labels the edge from parent[i] to node i. A bitmask of letter parities per node turns the condition into matching masks or masks that differ in one bit.

This repository uses a JSON stdin/stdout adapter so the original function or data-structure task can run in the desktop arena. This short prompt excerpt is linked above; consult the original page for diagrams and additional notes.

## Input

One JSON array containing the function arguments in the listed order. Arrays, matrices, strings, numbers, and null values use JSON syntax.

Function arguments:

- `n`: integer
- `parent`: integer[]
- `s`: string

Return type: integer.

## Output

Print the function result as one compact JSON value. For in-place questions, print the resulting mutated value.

## Constraints

- `n == parent.length == s.length`
- `1 <= n <= 10^5`
- `parent[0] == -1`
- `0 <= parent[i] <= n - 1` for every `i >= 1`
- `parent` represents a valid tree.
- `s` consists of only lowercase English letters.

## Tests

Sample cases match the public examples. Judge cases were generated for this repository from a reference solution and are not LeetCode's private judge data. JSON output must be compact and use the canonical order shown in the expected-output files.
