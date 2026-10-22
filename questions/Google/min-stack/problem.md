# Min Stack

- **LeetCode:** [155. Min Stack](https://leetcode.com/problems/min-stack)
- **Difficulty:** Medium
- **Topics:** Stack, Design

## Problem

Design a stack that supports push, pop, top, and retrieving the minimum element in constant time.

This repository uses a JSON stdin/stdout adapter so the original function or data-structure task can run in the desktop arena. This short prompt excerpt is linked above; consult the original page for diagrams and additional notes.

## Input

One JSON object with operations and arguments arrays, in LeetCode's design-problem format.

Implement the operations for MinStack using the methods below.

[
{
"params": [
{
"type": "integer",
"name": "value"
}
],
"return": {
"type": "void"
},
"name": "push"
},
{
"params": [],
"return": {
"type": "void"
},
"name": "pop"
},
{
"params": [],
"return": {
"type": "integer"
},
"name": "top"
},
{
"params": [],
"return": {
"type": "integer"
},
"name": "getMin"
}
]

## Output

Print a JSON array containing one result per operation; constructors and void methods produce `null`.

## Constraints

- -2^31 <= val <= 2^31 - 1
- Methods pop, top and getMin operations will always be called on non-empty stacks.
- At most 3 * 10^4 calls will be made to push, pop, top, and getMin.

## Tests

Sample inputs are adapted from the public examples. Remaining public examples are included as local judge fixtures; no private LeetCode judge data is copied. JSON output must be compact and use the canonical order shown in the expected-output files.
