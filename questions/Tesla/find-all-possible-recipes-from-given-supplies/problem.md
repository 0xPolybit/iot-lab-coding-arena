# Find All Possible Recipes from Given Supplies

- **LeetCode:** [2115. Find All Possible Recipes from Given Supplies](https://leetcode.com/problems/find-all-possible-recipes-from-given-supplies)
- **Difficulty:** Medium
- **Topics:** Array, Hash Table, String, Graph Theory, Topological Sort, Directed Acyclic Graph

## Problem

You have a list of recipes, the ingredients each one needs, and the ingredients you already own in unlimited quantity. A recipe can also serve as an ingredient for another recipe. Report every recipe that can eventually be prepared, keeping the order in which the recipes were listed.

This repository uses a JSON stdin/stdout adapter so the original function or data-structure task can run in the desktop arena. This short prompt excerpt is linked above; consult the original page for diagrams and additional notes.

## Input

One JSON array containing the function arguments in the listed order. Arrays, matrices, strings, numbers, and null values use JSON syntax.

Function arguments:

- `recipes`: string[]
- `ingredients`: string[][]
- `supplies`: string[]

Return type: string[].

## Output

Print the function result as one compact JSON value. For in-place questions, print the resulting mutated value.

Return the recipe names in the same order as the `recipes` array.

## Constraints

- `n == recipes.length == ingredients.length`
- `1 <= n <= 100`
- `1 <= ingredients[i].length, supplies.length <= 100`
- `1 <= recipes[i].length, ingredients[i][j].length, supplies[k].length <= 10`
- All strings consist of lowercase English letters.
- The values in `recipes` and `supplies` together are unique, and an ingredient list has no duplicates.

## Tests

Sample cases match the public examples. Judge cases were generated for this repository from a reference solution and are not LeetCode's private judge data. JSON output must be compact and use the canonical order shown in the expected-output files.
