# Smallest Common Region

- **LeetCode:** [1257. Smallest Common Region](https://leetcode.com/problems/smallest-common-region)
- **Difficulty:** Medium
- **Topics:** Array, Hash Table, String, Tree, Depth-First Search, Breadth-First Search, Binary Lifting, Lowest Common Ancestor

## Problem

Each list of region names begins with a region that contains every other region in that list, so together the lists describe a tree of containment. Given two region names, return the smallest region that contains both of them. A region contains itself and the answer is guaranteed to exist.

This repository uses a JSON stdin/stdout adapter so the original function or data-structure task can run in the desktop arena. This short prompt excerpt is linked above; consult the original page for diagrams and additional notes.

## Input

One JSON array containing the function arguments in the listed order. Arrays, matrices, strings, numbers, and null values use JSON syntax.

Function arguments:

- `regions`: string[][]
- `region1`: string
- `region2`: string

Return type: string.

## Output

Print the function result as one compact JSON value. For in-place questions, print the resulting mutated value.

## Constraints

- 2 <= regions.length <= 10^4
- 1 <= regions[i].length <= 20
- region1 and region2 are different names
- every name is 1 to 20 characters of English letters and spaces
- the lists describe a single containment tree

## Tests

Sample cases match the public examples. Judge cases were generated for this repository from a reference solution and are not LeetCode's private judge data. JSON output must be compact and use the canonical order shown in the expected-output files.
