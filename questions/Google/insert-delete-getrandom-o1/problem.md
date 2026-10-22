# Insert Delete GetRandom O(1)

- **LeetCode:** [380. Insert Delete GetRandom O(1)](https://leetcode.com/problems/insert-delete-getrandom-o1)
- **Difficulty:** Medium
- **Topics:** Array, Hash Table, Math, Design, Randomized

## Problem

Implement the RandomizedSet class:

This repository uses a JSON stdin/stdout adapter so the original function or data-structure task can run in the desktop arena. This short prompt excerpt is linked above; consult the original page for diagrams and additional notes.

## Input

One JSON object with operations and arguments arrays, in LeetCode's design-problem format.

Implement the operations for RandomizedSet using the methods below.

[
{
"params": [
{
"type": "integer",
"name": "val"
}
],
"name": "insert",
"return": {
"type": "boolean"
}
},
{
"params": [
{
"type": "integer",
"name": "val"
}
],
"return": {
"type": "boolean"
},
"name": "remove"
},
{
"params": [],
"name": "getRandom",
"return": {
"type": "integer"
}
}
]

## Output

Print one result per operation. In this local version, getRandom deterministically returns the smallest stored value.

## Constraints

- -2^31 <= val <= 2^31 - 1
- At most 2 * 10^5 calls will be made to insert, remove, and getRandom.
- There will be at least one element in the data structure when getRandom is called.

## Tests

Sample inputs are adapted from the public examples. Remaining public examples are included as local judge fixtures; no private LeetCode judge data is copied. JSON output must be compact and use the canonical order shown in the expected-output files.
