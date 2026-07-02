import json

raw_text = """
# Tier 1 (Must Master)
### Arrays
* Prefix Sum
* Suffix Sum
* Sliding Window
* Two Pointers
* Binary Search
* Binary Search on Answer
* Sorting
* Greedy
* Kadane's Algorithm
* HashMap/HashSet
* Monotonic Stack
* Difference Array
* Frequency Counting

### Strings
* Sliding Window
* KMP
* Rabin-Karp
* Z Algorithm
* Rolling Hash
* Prefix Function (LPS)
* Trie
* Palindrome Expansion
* Manacher's Algorithm (advanced)
* String Hashing

### Linked List
* Fast & Slow Pointer
* Reverse Linked List
* Merge Lists
* Cycle Detection
* LRU Cache
* Copy List with Random Pointer

### Stack & Queue
* Monotonic Stack
* Monotonic Queue
* Expression Evaluation
* Parentheses
* Sliding Window Maximum
* Min Stack
* Queue using Stacks
* Stack using Queues

### Recursion & Backtracking
* Subsequences
* Subsets
* Permutations
* Combination Sum
* N Queens
* Sudoku
* Rat in Maze
* Word Search

# Tier 2 (Trees & Graphs)
## Binary Trees
* DFS
* BFS
* Level Order
* Zigzag
* Diameter
* LCA
* Balanced Tree
* Path Sum
* Maximum Path Sum
* Boundary Traversal
* Vertical Order
* Serialize/Deserialize
* Morris Traversal

## BST
* Search
* Insert
* Delete
* Kth Smallest
* Validate BST
* BST Iterator
* Inorder Successor
* Recover BST

## Graphs
* DFS
* BFS
* Topological Sort
* Cycle Detection
* Connected Components
* Bipartite Graph
* Union Find
* MST (Kruskal)
* MST (Prim)
* Dijkstra
* Bellman Ford
* Floyd Warshall
* Kosaraju
* Tarjan
* Bridges
* Articulation Points
* SCC
* Euler Path
* Hamiltonian Path (rare)
* Multi Source BFS
* 0-1 BFS

# Tier 3 (Dynamic Programming)
## DP Basics
* Fibonacci
* Climbing Stairs
* House Robber
* Coin Change
* Knapsack
* Rod Cutting

## DP on Subsequences
* LIS
* LDS
* Bitonic
* LCS
* Edit Distance
* Distinct Subsequences
* Partition Equal Subset

## DP on Strings
* Wildcard Matching
* Regex Matching
* Palindrome Partitioning
* Minimum Insertions
* Longest Palindrome

## DP on Grids
* Unique Paths
* Minimum Path Sum
* Cherry Pickup
* Dungeon Game

## DP on Trees
* Tree Diameter DP
* House Robber III
* Tree Matching

## DP with Bitmask
* Traveling Salesman
* Assignment Problem

## Digit DP

## Interval DP
* Matrix Chain Multiplication
* Burst Balloons

## State Machine DP
* Stock Buy Sell
* Cooldown
* Transaction Fee

# Tier 4 (Greedy)
* Activity Selection
* Interval Scheduling
* Merge Intervals
* Jump Game
* Gas Station
* Huffman Coding
* Fractional Knapsack
* Minimum Platforms

# Tier 5 (Binary Search)
* Binary Search on Answer
* Peak Element
* Median of Two Arrays
* Allocate Books
* Aggressive Cows
* Koko Eating Bananas
* Split Array Largest Sum

# Tier 6 (Heaps)
* Top K
* Merge K Lists
* Merge K Arrays
* Running Median
* Median Finder
* Priority Scheduling
* K Closest Points
* IPO Problem

# Tier 7 (Hashing)
* Rolling Hash
* Prefix Hash
* Double Hashing
* Frequency Maps
* Custom Hashing
* Hash Collision Awareness

# Tier 8 (Bit Manipulation)
* XOR
* Bitmask
* Subset Enumeration
* Gray Code
* Count Bits
* Single Number
* Missing Number
* Power Set
* Maximum XOR

# Tier 9 (Trie)
* Dictionary
* Prefix Search
* Word Search II
* Replace Words
* Maximum XOR
* Auto Complete

# Tier 10 (Segment Trees)
* Segment Tree
* Lazy Propagation
* Fenwick Tree
* Range Update
* Range Query

# Tier 11 (Advanced Data Structures)
* Ordered Set
* Ordered Map
* Multiset
* Policy Based Data Structures (PBDS)
* Skip List (rare)

# Tier 12 (Mathematics)
* GCD
* LCM
* Sieve
* Prime Factorization
* Modular Arithmetic
* Fast Power
* Combinatorics
* Probability
* Catalan Numbers

# Tier 13 (Advanced Graph)
* DSU
* Offline Queries
* Euler Tour
* Heavy Light Decomposition
* Binary Lifting
* LCA
* Centroid Decomposition (rare)

# Tier 14 (Advanced String Algorithms)
* KMP
* Z Algorithm
* Rabin Karp
* Aho Corasick
* Suffix Array
* Suffix Automaton
* Suffix Tree
* Manacher

# Tier 15 (Advanced DP)
* Tree DP
* Bitmask DP
* Digit DP
* Probability DP
* Game DP
* DP Optimization
* Convex Hull Trick (rare)

# Tier 16 (Advanced Search)
* Meet in the Middle
* Branch and Bound
* Iterative Deepening DFS
* Bidirectional BFS
* A* Search (rare)

# Tier 17 (Design Questions in OA)
* LRU Cache
* LFU Cache
* Tiny URL
* Parking Lot
* Browser History
* File System
* Logger
* Rate Limiter
* Calendar Booking

# Tier 18 (Intervals)
* Merge
* Insert
* Remove
* Calendar
* Meeting Rooms
* Sweep Line

# Tier 19 (Geometry)
* Convex Hull
* Line Sweep
* Closest Pair

# Tier 20 (Miscellaneous)
* Reservoir Sampling
* Randomized Set
* Shuffle Array
* Quick Select
* Median of Stream
"""

tiers = []
current_tier = None
current_category = None

for line in raw_text.split("\n"):
    line = line.strip()
    if not line: continue
    
    if line.startswith("# Tier"):
        # e.g. "# Tier 1 (Must Master)"
        rest = line.replace("# Tier ", "")
        parts = rest.split(" ", 1)
        tier_num = int(parts[0])
        title = parts[1].replace("⭐⭐⭐⭐⭐", "").strip() if len(parts) > 1 else f"Tier {tier_num}"
        title = title.replace("(", "").replace(")", "").strip()
        
        current_tier = {
            "id": f"tier-{tier_num}",
            "tier": tier_num,
            "title": title,
            "categories": []
        }
        tiers.append(current_tier)
        current_category = None
        
    elif line.startswith("## ") or line.startswith("### "):
        cat_title = line.replace("#", "").strip()
        current_category = {
            "id": f"cat-{cat_title.lower().replace(' ', '-').replace('&', 'and')}",
            "title": cat_title,
            "algorithms": []
        }
        if current_tier is None: continue
        current_tier["categories"].append(current_category)
        
    elif line.startswith("* "):
        algo_title = line[2:].strip()
        if current_tier is None: continue
        
        if not current_category:
            current_category = {
                "id": f"cat-default-{current_tier['tier']}",
                "title": current_tier["title"].replace("(Must Master)", "").replace("(Greedy)", "Greedy").strip(),
                "algorithms": []
            }
            if current_category["title"] == "": current_category["title"] = "General"
            current_tier["categories"].append(current_category)
            
        current_category["algorithms"].append({
            "id": f"alg-{algo_title.lower().replace(' ', '-').replace('/', '-').replace('(', '').replace(')', '')}",
            "title": algo_title,
            "difficulty": "Medium",
            "estimatedTime": "2 hours",
            "interviewFrequency": "High",
            "status": "Not Started",
            "completion": 0
        })

ts_code = 'import { Tier } from "./topics"\n\nexport const fullCurriculum: Tier[] = ' + json.dumps(tiers, indent=2) + ";\n"

with open("src/lib/data/curriculum.ts", "w", encoding="utf-8") as f:
    f.write(ts_code)
