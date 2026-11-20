# Goldman Sachs interview questions

![Goldman Sachs logo](logo.png)

This sheet contains 30 LeetCode questions selected from the Goldman Sachs entries in the liquidslr company-wise list. Each folder has a short original prompt, a JSON stdin/stdout adapter, and paired sample and judge fixtures generated for this repository. These are practice files, not LeetCode's private tests.

Logo source: [Google favicon service](https://www.google.com/s2/favicons?domain=goldmansachs.com&sz=256). The Goldman Sachs logo remains the company's trademark.

Source list: [liquidslr/leetcode-company-wise-problems — Goldman Sachs/5. All.csv](https://github.com/liquidslr/leetcode-company-wise-problems/blob/main/Goldman%20Sachs/5.%20All.csv).

Median of Two Sorted Arrays is adapted: the original returns a floating-point median, which the integer-only adapter cannot compare exactly, so this version reports twice the median (see its problem.md).

|   # | Question                                                                                                    | Difficulty | Topics                                                                                                    |
| --: | ----------------------------------------------------------------------------------------------------------- | ---------- | --------------------------------------------------------------------------------------------------------- |
|   1 | [Trapping Rain Water](trapping-rain-water/problem.md)                                                       | Hard       | Array, Two Pointers, Dynamic Programming, Stack, Monotonic Stack                                          |
|   2 | [Median of Two Sorted Arrays](median-of-two-sorted-arrays/problem.md)                                       | Hard       | Array, Binary Search, Divide and Conquer                                                                  |
|   3 | [First Unique Character in a String](first-unique-character-in-a-string/problem.md)                         | Easy       | Hash Table, String, Queue, Counting                                                                       |
|   4 | [High Five](high-five/problem.md)                                                                           | Easy       | Array, Hash Table, Sorting, Heap (Priority Queue)                                                         |
|   5 | [Fraction to Recurring Decimal](fraction-to-recurring-decimal/problem.md)                                   | Medium     | Hash Table, Math, String                                                                                  |
|   6 | [Minimum Path Sum](minimum-path-sum/problem.md)                                                             | Medium     | Array, Dynamic Programming, Matrix                                                                        |
|   7 | [Container With Most Water](container-with-most-water/problem.md)                                           | Medium     | Array, Two Pointers, Greedy                                                                               |
|   8 | [Longest Substring Without Repeating Characters](longest-substring-without-repeating-characters/problem.md) | Medium     | Hash Table, String, Sliding Window                                                                        |
|   9 | [Merge Intervals](merge-intervals/problem.md)                                                               | Medium     | Array, Sorting, Quicksort                                                                                 |
|  10 | [Number of Islands](number-of-islands/problem.md)                                                           | Medium     | Array, Depth-First Search, Breadth-First Search, Union-Find, Matrix                                       |
|  11 | [Search in Rotated Sorted Array](search-in-rotated-sorted-array/problem.md)                                 | Medium     | Array, Binary Search                                                                                      |
|  12 | [Find the Winner of the Circular Game](find-the-winner-of-the-circular-game/problem.md)                     | Medium     | Array, Math, Recursion, Queue, Simulation                                                                 |
|  13 | [Group Anagrams](group-anagrams/problem.md)                                                                 | Medium     | Array, Hash Table, String, Sorting                                                                        |
|  14 | [Best Time to Buy and Sell Stock](best-time-to-buy-and-sell-stock/problem.md)                               | Easy       | Array, Dynamic Programming                                                                                |
|  15 | [Find Minimum in Rotated Sorted Array](find-minimum-in-rotated-sorted-array/problem.md)                     | Medium     | Array, Binary Search                                                                                      |
|  16 | [Longest Palindromic Subsequence](longest-palindromic-subsequence/problem.md)                               | Medium     | String, Dynamic Programming                                                                               |
|  17 | [Two Sum](two-sum/problem.md)                                                                               | Easy       | Array, Hash Table                                                                                         |
|  18 | [Decode Ways](decode-ways/problem.md)                                                                       | Medium     | String, Dynamic Programming                                                                               |
|  19 | [Maximum Subarray](maximum-subarray/problem.md)                                                             | Medium     | Array, Divide and Conquer, Dynamic Programming                                                            |
|  20 | [Car Pooling](car-pooling/problem.md)                                                                       | Medium     | Array, Sorting, Heap (Priority Queue), Simulation, Prefix Sum                                             |
|  21 | [Robot Return to Origin](robot-return-to-origin/problem.md)                                                 | Easy       | String, Simulation                                                                                        |
|  22 | [Best Time to Buy and Sell Stock II](best-time-to-buy-and-sell-stock-ii/problem.md)                         | Medium     | Array, Dynamic Programming, Greedy                                                                        |
|  23 | [Pascal's Triangle](pascals-triangle/problem.md)                                                            | Easy       | Array, Dynamic Programming                                                                                |
|  24 | [Top K Frequent Elements](top-k-frequent-elements/problem.md)                                               | Medium     | Array, Hash Table, Divide and Conquer, Sorting, Heap (Priority Queue), Bucket Sort, Counting, Quickselect |
|  25 | [Sliding Window Maximum](sliding-window-maximum/problem.md)                                                 | Hard       | Array, Queue, Sliding Window, Heap (Priority Queue), Monotonic Queue, Range Minimum/Maximum Query         |
|  26 | [Shortest Subarray with Sum at Least K](shortest-subarray-with-sum-at-least-k/problem.md)                   | Hard       | Array, Binary Search, Queue, Sliding Window, Heap (Priority Queue), Prefix Sum, Monotonic Queue           |
|  27 | [Valid Parentheses](valid-parentheses/problem.md)                                                           | Easy       | String, Stack, Bracket Sequences                                                                          |
|  28 | [Binary Tree Maximum Path Sum](binary-tree-maximum-path-sum/problem.md)                                     | Hard       | Dynamic Programming, Tree, Depth-First Search, Binary Tree, DP on Trees                                   |
|  29 | [Largest Rectangle in Histogram](largest-rectangle-in-histogram/problem.md)                                 | Hard       | Array, Stack, Monotonic Stack, Range Minimum/Maximum Query                                                |
|  30 | [Move Zeroes](move-zeroes/problem.md)                                                                       | Easy       | Array, Two Pointers                                                                                       |
