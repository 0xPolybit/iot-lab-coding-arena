# Time Based Key-Value Store

- **LeetCode:** [981. Time Based Key-Value Store](https://leetcode.com/problems/time-based-key-value-store)
- **Difficulty:** Medium
- **Topics:** Hash Table, String, Binary Search, Design

## Problem

Design a time-based key-value data structure that can store multiple values for the same key at different time stamps and retrieve the key's value…

This repository uses a JSON stdin/stdout adapter so the original function or data-structure task can run in the desktop arena. This short prompt excerpt is linked above; consult the original page for diagrams and additional notes.

## Input

One JSON object with operations and arguments arrays, in LeetCode's design-problem format.

Implement the operations for TimeMap using the methods below.

[
{
"params": [
{
"type": "string",
"name": "key"
},
{
"type": "string",
"name": "value"
},
{
"type": "integer",
"name": "timestamp"
}
],
"return": {
"type": "void"
},
"name": "set"
},
{
"params": [
{
"type": "string",
"name": "key"
},
{
"type": "integer",
"name": "timestamp"
}
],
"return": {
"type": "string"
},
"name": "get"
}
]

## Output

Print a JSON array containing one result per operation; constructors and void methods produce `null`.

## Constraints

- 1 <= key.length, value.length <= 100
- key and value consist of lowercase English letters and digits.
- 1 <= timestamp <= 10^7
- All the timestamps timestamp of set are strictly increasing.
- At most 2 * 10^5 calls will be made to set and get.

## Tests

Sample inputs are adapted from the public examples. Remaining public examples are included as local judge fixtures; no private LeetCode judge data is copied. JSON output must be compact and use the canonical order shown in the expected-output files.
