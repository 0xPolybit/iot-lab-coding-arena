# Sort the People

- **LeetCode:** [2418. Sort the People](https://leetcode.com/problems/sort-the-people)
- **Difficulty:** Easy
- **Topics:** Array, Hash Table, String, Sorting
- **Method:** `sortPeople`

## Problem

The arrays names and heights describe the same people: names[i] is the name of the person whose height is heights[i]. All heights are different. Return the names ordered from the tallest person to the shortest.

This repository uses a JSON stdin/stdout adapter so the original function or data-structure task can run in the desktop arena. This short prompt excerpt is linked above; consult the original page for diagrams and additional notes.

## Input

One JSON array containing the function arguments in the listed order. Arrays, matrices, strings, numbers, and null values use JSON syntax.

Function arguments:

- `names`: string[]
- `heights`: integer[]

Return type: string[].

## Output

Print the function result as one compact JSON value. For in-place questions, print the resulting mutated value.

## Constraints

- n == names.length == heights.length
- 1 <= n <= 1000
- 1 <= names[i].length <= 20
- 1 <= heights[i] <= 10^5
- names[i] contains only English letters, in lower or upper case.
- All values in heights are distinct.

## Tests

Sample cases match the public examples. Judge cases were generated for this repository from a reference solution and are not LeetCode's private judge data. JSON output must be compact and use the canonical order shown in the expected-output files.
