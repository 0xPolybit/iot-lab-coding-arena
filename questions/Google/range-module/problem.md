# Range Module

- **LeetCode:** [715. Range Module](https://leetcode.com/problems/range-module)
- **Difficulty:** Hard
- **Topics:** Design, Segment Tree, Ordered Set

## Problem

A Range Module is a module that tracks ranges of numbers.

This repository uses a JSON stdin/stdout adapter so the original function or data-structure task can run in the desktop arena. This short prompt excerpt is linked above; consult the original page for diagrams and additional notes.

## Input

One JSON object with operations and arguments arrays, in LeetCode's design-problem format.

Implement the operations for RangeModule using the methods below.

[
{
"name": "addRange",
"params": [
{
"type": "integer",
"name": "left"
},
{
"type": "integer",
"name": "right"
}
],
"return": {
"type": "void"
}
},
{
"name": "queryRange",
"params": [
{
"type": "integer",
"name": "left"
},
{
"type": "integer",
"name": "right"
}
],
"return": {
"type": "boolean"
}
},
{
"name": "removeRange",
"params": [
{
"type": "integer",
"name": "left"
},
{
"type": "integer",
"name": "right"
}
],
"return": {
"type": "void"
}
}
]

## Output

Print a JSON array containing one result per operation; constructors and void methods produce `null`.

## Constraints

- 1 <= left < right <= 10^9
- At most 10^4 calls will be made to addRange, queryRange, and removeRange.

## Tests

Sample inputs are adapted from the public examples. Remaining public examples are included as local judge fixtures; no private LeetCode judge data is copied. JSON output must be compact and use the canonical order shown in the expected-output files.
