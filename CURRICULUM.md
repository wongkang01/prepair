# prepair curriculum

Status: drafted on 2026-12-12 from `PLAN.md` and revised three times after the user's decisions.
The second revision cut the LeetCode problems to the practice budget in `PLAN.md` and merged overlapping subconcepts.
The third revision extended v1 to Master, re-partitioned Master, and fixed the subtier of every subconcept.
Choices that `PLAN.md` does not settle are marked "Assumed" and are repeated under [Unverified and open questions](#unverified-and-open-questions).

## How to read this file

Content is organised as track, then tier, then pattern, then subconcept.
A subconcept is the unit of play: one trigger, the components behind it, and at most three LeetCode problems.

1. [Conventions](#conventions) explains the subconcept ID scheme, the drill types, the LeetCode budget, and the link policy.
2. [v1 scope](#v1-scope) says what ships first, [Map](#map) lists every tier, pattern and subconcept of both tracks, [Subtiers](#subtiers) says which subconcepts belong to each subtier, [Merged subconcepts](#merged-subconcepts) lists the retired IDs, and [Coverage](#coverage) compares the chosen problems with two public lists.
3. [Visualisations](#visualisations) defines the reusable visualisation types and which subconcepts use each.
4. [Code tracing by tier](#code-tracing-by-tier) says what is traced at each DSA tier.
5. [DSA track: subconcept outlines](#dsa-track-subconcept-outlines) and [System design track: subconcept outlines](#system-design-track-subconcept-outlines) give every subconcept at outline level.
6. [Promotion, defence and placement games](#promotion-defence-and-placement-games) says what each game covers.
7. [Worked example 1](#worked-example-1-dsa-g21-hash-tracking) and [Worked example 2](#worked-example-2-sd-g21-rest-resource-design) are two subconcepts written to the level the app would ship.
8. [Unverified and open questions](#unverified-and-open-questions) lists what could not be confirmed and what needs a decision.

## Conventions

### Subconcept IDs

A subconcept ID is the track, the tier letter, the pattern number and the subconcept number, as in `DSA-G2.1`.
The tier letters are B (Bronze), S (Silver), G (Gold), P (Platinum), D (Diamond), M (Master) and C (Challenger).
These short IDs are used for cross-references in this file.
Each outline also gives a content ID, which is the dotted slug path that the app's content schema already uses: track, pattern, subconcept, as in `dsa.arrays.hash-tracking`.

### What a subconcept outline contains

- Triggers: the phrases in a problem statement or a requirement that should make the player think of this subconcept.
- Subskills: three to six statements of what the player can do.
  These are the rows of the examiner's rubric.
- Drills: what each of the four drill types looks like for this subconcept.
- Visualisation: the view types it uses and one line on what is shown and what a step changes.
- Primer: a free page that teaches the subconcept, linked and never copied.
  Where no good free page exists, the line reads "primer written in-app" and the app carries the whole primer.
  A "Reference" line then lists free pages that support the primer without teaching the subconcept themselves.
- Problems or exercises: at most three LeetCode problems and an in-app exercise set for DSA, multiple-choice and structured-response questions for system design.

### Drill types

| Drill | DSA | System design |
| --- | --- | --- |
| trace | Step through code and report the state after each step. | Follow one request across a diagram or a timeline and report the state after each hop. |
| predict | Give the output of a snippet without running it. | Give the outcome of a failure or of a sequence of requests. |
| implement | Write one sub-step in the app editor, checked by hidden tests. | Produce one artefact, such as an endpoint list, a schema, a shard key or a retry policy. |
| trigger | Name the pattern for a problem statement shown without a label. | Name the building block or pattern for a requirement shown without a label. |
| scenario | Write the few lines a described need calls for, checked by hidden tests, with no word of which building block to use. | None. |

A DSA subconcept has a trigger drill or a scenario drill, or both.
Telling patterns apart is a trigger drill; choosing a building block and using it is a scenario drill.
Trigger statements are written for prepair in its own words.
Every trigger drill mixes in statements from other subconcepts, so the player has to tell them apart.

### LeetCode problems and where repetition comes from

`PLAN.md` sets the practice budget, and this file follows it.
The goal is to recognise patterns and to understand the components of each problem, not to solve many problems.

- The path from Bronze to Diamond uses 65 LeetCode problems, against a budget of fewer than 100.
  Master adds 26, against a budget of about 30.
  Challenger, which is post-v1, adds 17.
- A subconcept has at most three LeetCode problems.
  17 v1 subconcepts in DSA have none: all of Bronze and Silver, and the subconcepts that are pure mechanics.
- A problem earns its place only by teaching a trigger or a component the player has not met.
  Near-duplicates were dropped.
- Problems are listed in order.
  The first is the cleanest example of the trigger, and the last mixes the trigger with something learned earlier.
- Each problem row says why the problem is there.
- When two candidates taught the same thing, the one in NeetCode 150 was preferred.
  The "Lists" column shows NC for NeetCode 150 and TI for LeetCode's Top Interview 150.
- Within a subconcept an easy comes before a medium, and a medium opens as soon as the problem before it is done.
- Hard problems appear only in Challenger.
- Every problem is free, and every problem appears in exactly one subconcept.
- Repetition does not come from LeetCode.
  It comes from the in-app subproblem drills, the in-app exercise set, the next-day reimplementation, and spaced review without the pattern label.
- An in-app exercise set runs in the app's Python runner against hidden tests.
  Every subconcept with no LeetCode problem has one, and some others have one too.

### Subskill levels

`PLAN.md` fixes the scale at 0 to 5 and says that a subconcept is mastered when every subskill is at level 4, "can do independently".
Assumed: the wording of the other levels is mine.
The rubrics in the worked examples describe level 4.

| Level | Meaning |
| --- | --- |
| 0 | Not seen. |
| 1 | Recognises the idea when it is shown. |
| 2 | Explains it with prompting. |
| 3 | Explains it without prompting and applies it to the standard example. |
| 4 | Can do independently: applies it to a variant not seen before, states complexity and one edge case unasked, and justifies the choice against an alternative. |
| 5 | Holds level 4 across spaced reviews and on unlabelled problems. |

### Sources and link policy

- Hello Interview's DSA course, starting at [Data Structures and Algorithms Introduction](https://www.hellointerview.com/learn/code), supplied the pattern breakdown from Gold upward.
  Its sidebar has 16 pattern sections holding 120 pages.
  Every free page is linked from at least one subconcept, and every gated page is listed at the end of this file.
- Hello Interview's System Design in a Hurry supplied the structure of the system design track.
- The notes vault supplied the fundamentals for Bronze, Silver, Gold and the early system design tiers.
  Vault notes are named by their slug as drafting sources and are not linked, because the vault is private.
- The Python documentation is linked as a primer where no Hello Interview page fits.
- Neither player has Hello Interview Premium, so a gated page is never the primer of a v1 subconcept.
  A Hello Interview link marked "(gated)" needed Premium on 2026-12-12.
  Such links appear only in the Challenger outlines and in the reference tables.
- Where Hello Interview has no free page, the primer is one of these free sources: the PostgreSQL documentation, Operating Systems: Three Easy Pieces, Use The Index, Luke, the Amazon S3 User Guide, and CP-Algorithms.
  Each one was loaded and read before it was linked.
- Every LeetCode number, title and difficulty was checked against LeetCode's own problem list on 2026-12-12.
- All text in this file was written for prepair.
  No problem statement, article text or diagram from Hello Interview or LeetCode is reproduced.

### How Hello Interview's DSA sections map onto subconcepts

| Hello Interview section | prepair subconcepts |
| --- | --- |
| Two Pointers | DSA-G3.1, DSA-G3.2, DSA-P1.2, DSA-C1.1 |
| Sliding Window | DSA-P3.2, DSA-D1.2, DSA-C1.1 |
| Intervals | DSA-D2.1, DSA-C1.3 |
| Stack | DSA-S3.1, DSA-G5.1, DSA-D3.2, DSA-C1.2 |
| Linked List | DSA-G4.1, DSA-G4.3 |
| Binary Search | DSA-G1.2, DSA-D5.1, DSA-C2.1 |
| Heap | DSA-P3.4, DSA-M7.1, DSA-C1.3 |
| Depth-First Search | DSA-P1.1, DSA-P2.1, DSA-P2.2, DSA-P2.3, DSA-P2.5, DSA-D7.1, DSA-M1.1, DSA-C2.4 |
| Breadth-First Search | DSA-P2.6, DSA-D7.1, DSA-M1.1, DSA-C2.2 |
| Backtracking | DSA-M2.1, DSA-C2.3 |
| Graphs | DSA-M1.2 |
| Dynamic Programming | DSA-D10.1, DSA-M3.1, DSA-M3.2, DSA-C3.1 |
| Greedy Algorithms | DSA-P3.3, DSA-M4.1 |
| Trie | DSA-M5.1 |
| Prefix Sum | DSA-P3.1, DSA-D9.1 |
| Matrices | DSA-D8.1 |

These subconcepts have no Hello Interview page: all of Bronze and Silver except DSA-S3.1, DSA-G1.3, DSA-G2.1 to DSA-G2.3, DSA-G6.1, DSA-M3.4, DSA-M8.1, DSA-C3.2 and DSA-C3.3.
DSA-M1.3 has only gated Hello Interview pages, so its primer comes from CP-Algorithms.
Hello Interview has no hashing section, so the Arrays pattern, including the first fixture, is prepair's own.

## v1 scope

v1 is the full path from Bronze to Master in both tracks.
That is DSA Bronze, Silver, Gold, Platinum, Diamond and Master, and system design Gold, Platinum, Diamond and Master.
Challenger comes after v1, and it is marked "post-v1" in the map and in the outline headings.

| Track | v1 tiers | v1 subconcepts | v1 LeetCode problems | Post-v1 tier | Post-v1 subconcepts | Post-v1 LeetCode problems |
| --- | --- | --- | --- | --- | --- | --- |
| DSA | Bronze to Master | 56 | 91 | Challenger | 10 | 17 |
| System design | Gold to Master | 29 | 0 | Challenger | 8 | 0 |
| Both | | 85 | 91 | | 18 | 17 |

- Every v1 subconcept has a complete outline: triggers, subskills, the four drill types, a visualisation line, a free primer or the "primer written in-app" marker, a subtier, and a problem or question set.
- No v1 subconcept depends on Hello Interview Premium or LeetCode Premium, and the build that produced this file checks both.
- The path from Bronze to Diamond uses 65 LeetCode problems, under the budget of fewer than 100, and Master adds 26.
- The outlines are not the shipped content.
  Each v1 subconcept is later authored into a typed content file, to the level of the two worked examples, and the worked examples are the template.
- The Challenger outlines are kept as planning material.
  They were not re-partitioned, some of their primers are gated Hello Interview pages, and that is left as it is until Challenger is scheduled.

## Map

### Counts

| Track | Tier | Scope | Patterns | Subconcepts | LeetCode problems | Easy | Medium | Hard |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| DSA | Bronze | v1 | 4 | 7 | 0 | 0 | 0 | 0 |
| DSA | Silver | v1 | 4 | 8 | 0 | 0 | 0 | 0 |
| DSA | Gold | v1 | 6 | 11 | 24 | 14 | 10 | 0 |
| DSA | Platinum | v1 | 3 | 11 | 24 | 8 | 16 | 0 |
| DSA | Diamond | v1 | 8 | 8 | 17 | 1 | 16 | 0 |
| DSA | Master | v1 | 7 | 11 | 26 | 0 | 26 | 0 |
| DSA | Challenger | post-v1 | 3 | 10 | 17 | 0 | 0 | 17 |
| DSA | Total | v1 | 32 | 56 | 91 | 23 | 68 | 0 |
| DSA | Total | post-v1 | 3 | 10 | 17 | 0 | 0 | 17 |
| System design | Gold | v1 | 4 | 8 | 0 | 0 | 0 | 0 |
| System design | Platinum | v1 | 4 | 7 | 0 | 0 | 0 | 0 |
| System design | Diamond | v1 | 4 | 7 | 0 | 0 | 0 | 0 |
| System design | Master | v1 | 6 | 7 | 0 | 0 | 0 | 0 |
| System design | Challenger | post-v1 | 3 | 8 | 0 | 0 | 0 | 0 |
| System design | Total | v1 | 18 | 29 | 0 | 0 | 0 | 0 |
| System design | Total | post-v1 | 3 | 8 | 0 | 0 | 0 | 0 |

### DSA track

| Tier | Pattern | Subconcepts |
| --- | --- | --- |
| Bronze | B1 Values and Control Flow | B1.1 Values, Operators and Conditionals, B1.3 Loops and Accumulators |
| Bronze | B2 Sequences | B2.2 Strings, Lists and Tuples, B2.3 Mutability and Aliasing |
| Bronze | B3 Functions | B3.1 Functions and Scope, B3.2 Reading Errors |
| Bronze | B4 Lookup Structures | B4.1 Dictionaries and Sets |
| Silver | S1 Python in Depth | S1.1 Memory Model, Frames and Copying, S1.3 Comprehensions and Iteration Tools |
| Silver | S2 Object-Oriented Programming | S2.1 Classes, Instances and Special Methods, S2.3 Encapsulation and Invariants, S2.4 Inheritance and Polymorphism |
| Silver | S3 Abstract Data Types | S3.1 Stack and Queue ADTs, S3.2 Exceptions |
| Silver | S4 Efficiency | S4.1 Big-O from Code Structure |
| Gold | G1 Searching and Sorting | G1.2 Binary Search Basics, G1.3 Elementary Sorting |
| Gold | G2 Arrays | G2.1 Hash Tracking, G2.2 Frequency Counting, G2.3 Complement and Index Lookup |
| Gold | G3 Two Pointers | G3.1 Converging Pointers, G3.2 Read and Write Pointers |
| Gold | G4 Linked Lists | G4.1 Traversal and Rewiring, G4.3 Fast and Slow Pointers |
| Gold | G5 Stacks | G5.1 Stack Matching and Evaluation |
| Gold | G6 Program Structure | G6.1 Modules and Imports |
| Platinum | P1 Recursion | P1.1 Recursion Fundamentals, P1.2 Sorting and Sort-First Problems |
| Platinum | P2 Binary Trees | P2.1 Tree Traversals, P2.2 DFS Return Values, P2.3 DFS Passing Values Down, P2.5 Binary Search Trees, P2.6 Level-Order BFS |
| Platinum | P3 Array Patterns | P3.1 Prefix Sums, P3.2 Fixed-Length Sliding Window, P3.3 Single-Pass Greedy, P3.4 Heaps and Top K |
| Diamond | D1 Two Pointers and Windows | D1.2 Variable-Length Sliding Window |
| Diamond | D2 Intervals | D2.1 Interval Merging and Scheduling |
| Diamond | D3 Stacks | D3.2 Monotonic Stack |
| Diamond | D5 Binary Search | D5.1 Binary Search Beyond a Sorted Array |
| Diamond | D7 Grids | D7.1 Grid Traversal |
| Diamond | D8 Matrices | D8.1 Matrix Index Manipulation |
| Diamond | D9 Prefix Sums | D9.1 Prefix Sum with a Hash Map |
| Diamond | D10 Dynamic Programming | D10.1 One-Dimensional DP |
| Master | M1 Graphs | M1.1 Graph Traversal and Connectivity, M1.2 Topological Sort, M1.3 Weighted Shortest Paths |
| Master | M2 Backtracking | M2.1 Backtracking |
| Master | M3 Dynamic Programming | M3.1 Decision DP on a Sequence, M3.2 Two-Dimensional DP, M3.4 Knapsack DP |
| Master | M4 Greedy | M4.1 Reach and Partition Greedy |
| Master | M5 Tries | M5.1 Prefix Trees |
| Master | M7 Heaps | M7.1 Heap Scheduling and K-Way Merge |
| Master | M8 Design | M8.1 Composite Data Structure Design |
| Challenger (post-v1) | C1 Level 1: One Pattern at Its Limit | C1.1 Hard Windows and Two Pointers, C1.2 Hard Stacks, C1.3 Hard Heaps and Lists |
| Challenger (post-v1) | C2 Level 2: Two Patterns Combined | C2.1 Hard Binary Search, C2.2 Hard Graph Search, C2.3 Hard Backtracking and Tries, C2.4 Hard Trees |
| Challenger (post-v1) | C3 Level 3: Hard DP, Hard Design and Speed | C3.1 Hard Dynamic Programming, C3.2 Hard Design, C3.3 Speed Rounds |

### System design track

| Tier | Pattern | Subconcepts |
| --- | --- | --- |
| Gold | G1 Networking Fundamentals | G1.1 Request Lifecycle and Transport, G1.3 HTTP Semantics |
| Gold | G2 API Design | G2.1 REST Resource Design, G2.2 API Patterns and Security |
| Gold | G3 Processes and Threads | G3.1 Processes versus Threads, G3.2 Race Conditions and Mutual Exclusion |
| Gold | G4 Relational Data | G4.1 Relational Modelling and SQL, G4.2 Transactions and ACID |
| Platinum | P1 Concurrency | P1.1 Concurrency versus Parallelism, P1.2 Synchronisation and Deadlock |
| Platinum | P2 Scaling a Service | P2.2 Scaling Out and Load Balancing, P2.3 Timeouts, Retries and Circuit Breakers |
| Platinum | P3 Communication Styles | P3.1 Protocol Choice |
| Platinum | P4 Storage Fundamentals | P4.1 Database Indexing, P4.2 Data Models and Choosing a Database |
| Diamond | D1 Delivery Framework | D1.1 Delivery Framework |
| Diamond | D2 Core Concepts | D2.1 Caching, D2.2 Replication and CAP, D2.3 Sharding and Consistent Hashing |
| Diamond | D3 Building Blocks | D3.1 Blob Storage and CDN, D3.2 Queues and Streams |
| Diamond | D4 Small Designs | D4.4 Small Designs |
| Master | M1 Scaling Patterns | M1.1 Scaling Reads and Writes |
| Master | M2 Realtime and Asynchronous Patterns | M2.1 Real-time Updates, M2.2 Long-Running and Multi-Step Work |
| Master | M3 Correctness Patterns | M3.1 Dealing with Contention |
| Master | M4 Data-Shape Patterns | M4.2 Proximity-Based Services |
| Master | M5 Technology Deep Dives | M5.3 Databases and Search in Depth |
| Master | M6 Infrastructure Components | M6.1 Redis, Rate Limiters and Caches |
| Challenger (post-v1) | C1 Level 1: Hard Designs Led by One Pattern | C1.1 Dispatch and Geo at Scale, C1.2 Crawl and Pipeline Systems, C1.3 Collaborative and Turn-Based Realtime |
| Challenger (post-v1) | C2 Level 2: Data-Intensive Designs | C2.1 Streaming Aggregation, C2.2 Search and AI Serving, C2.3 Coordination and Change Propagation |
| Challenger (post-v1) | C3 Level 3: Correctness at Scale and Critique | C3.1 Money and Inventory Correctness, C3.2 Case Study Critique |

## Subtiers

Every tier has subtiers 1 to 3, and `PLAN.md` moves a player up a subtier at 100 RR.
The table fixes which subconcepts belong to each subtier, so that progress through a tier has a defined order.

- Assumed: a player works the subconcepts of their current subtier, and those are the subconcepts that pay RR.
- A subconcept from an earlier subtier still returns in spaced review, and a failed review still costs RR.
- A tier's promotion game, its defence game and its placement probe draw from all three subtiers of that tier, so nothing taught in the tier is exempt.
- The order inside a subtier is the order of the outlines.
- For Challenger, the three levels are the three subtiers.

| Track | Tier | Subtier 1 | Subtier 2 | Subtier 3 |
| --- | --- | --- | --- | --- |
| DSA | Bronze | B1.1 Values, Operators and Conditionals, B1.3 Loops and Accumulators | B2.2 Strings, Lists and Tuples, B2.3 Mutability and Aliasing | B3.1 Functions and Scope, B3.2 Reading Errors, B4.1 Dictionaries and Sets |
| DSA | Silver | S1.1 Memory Model, Frames and Copying, S1.3 Comprehensions and Iteration Tools | S2.1 Classes, Instances and Special Methods, S2.3 Encapsulation and Invariants, S2.4 Inheritance and Polymorphism | S3.1 Stack and Queue ADTs, S3.2 Exceptions, S4.1 Big-O from Code Structure |
| DSA | Gold | G1.2 Binary Search Basics, G1.3 Elementary Sorting, G2.1 Hash Tracking, G2.2 Frequency Counting | G2.3 Complement and Index Lookup, G3.1 Converging Pointers, G3.2 Read and Write Pointers | G4.1 Traversal and Rewiring, G4.3 Fast and Slow Pointers, G5.1 Stack Matching and Evaluation, G6.1 Modules and Imports |
| DSA | Platinum | P1.1 Recursion Fundamentals, P1.2 Sorting and Sort-First Problems, P2.1 Tree Traversals | P2.2 DFS Return Values, P2.3 DFS Passing Values Down, P2.5 Binary Search Trees, P2.6 Level-Order BFS | P3.1 Prefix Sums, P3.2 Fixed-Length Sliding Window, P3.3 Single-Pass Greedy, P3.4 Heaps and Top K |
| DSA | Diamond | D1.2 Variable-Length Sliding Window, D2.1 Interval Merging and Scheduling, D3.2 Monotonic Stack | D5.1 Binary Search Beyond a Sorted Array, D7.1 Grid Traversal, D8.1 Matrix Index Manipulation | D9.1 Prefix Sum with a Hash Map, D10.1 One-Dimensional DP |
| DSA | Master | M1.1 Graph Traversal and Connectivity, M1.2 Topological Sort, M1.3 Weighted Shortest Paths, M2.1 Backtracking | M3.1 Decision DP on a Sequence, M3.2 Two-Dimensional DP, M3.4 Knapsack DP | M4.1 Reach and Partition Greedy, M5.1 Prefix Trees, M7.1 Heap Scheduling and K-Way Merge, M8.1 Composite Data Structure Design |
| DSA | Challenger (post-v1) | C1.1 Hard Windows and Two Pointers, C1.2 Hard Stacks, C1.3 Hard Heaps and Lists | C2.1 Hard Binary Search, C2.2 Hard Graph Search, C2.3 Hard Backtracking and Tries, C2.4 Hard Trees | C3.1 Hard Dynamic Programming, C3.2 Hard Design, C3.3 Speed Rounds |
| System design | Gold | G1.1 Request Lifecycle and Transport, G1.3 HTTP Semantics | G2.1 REST Resource Design, G2.2 API Patterns and Security | G3.1 Processes versus Threads, G3.2 Race Conditions and Mutual Exclusion, G4.1 Relational Modelling and SQL, G4.2 Transactions and ACID |
| System design | Platinum | P1.1 Concurrency versus Parallelism, P1.2 Synchronisation and Deadlock | P2.2 Scaling Out and Load Balancing, P2.3 Timeouts, Retries and Circuit Breakers, P3.1 Protocol Choice | P4.1 Database Indexing, P4.2 Data Models and Choosing a Database |
| System design | Diamond | D1.1 Delivery Framework, D2.1 Caching | D2.2 Replication and CAP, D2.3 Sharding and Consistent Hashing | D3.1 Blob Storage and CDN, D3.2 Queues and Streams, D4.4 Small Designs |
| System design | Master | M1.1 Scaling Reads and Writes, M2.1 Real-time Updates | M2.2 Long-Running and Multi-Step Work, M3.1 Dealing with Contention | M4.2 Proximity-Based Services, M5.3 Databases and Search in Depth, M6.1 Redis, Rate Limiters and Caches |
| System design | Challenger (post-v1) | C1.1 Dispatch and Geo at Scale, C1.2 Crawl and Pipeline Systems, C1.3 Collaborative and Turn-Based Realtime | C2.1 Streaming Aggregation, C2.2 Search and AI Serving, C2.3 Coordination and Change Propagation | C3.1 Money and Inventory Correctness, C3.2 Case Study Critique |

## Merged subconcepts

An earlier draft had 140 subconcepts, which was too fine-grained for the 80-20 goal.
38 of them were merged into another subconcept, in two rounds: first Bronze to Diamond, then Master.
A merge was made where a player who masters the survivor gets the merged subconcept almost for free, or where a subconcept held a single problem whose idea already had a home.
No merge was made only to reduce a count.

- A surviving subconcept keeps its short ID and its content ID, even where its name grew to cover what it absorbed.
- Short IDs are not renumbered, so the numbering has gaps.
- The old IDs below are retired and must not be reused.
- SD-D4.4 Small Designs is new, and it replaces the three one-product subconcepts SD-D4.1 to SD-D4.3.
- A draft subconcept on bit manipulation was removed outright, so it is not in the table.
- The Challenger subconcepts were not re-partitioned.

| Old ID | Old name | Old content ID | Now part of | Why |
| --- | --- | --- | --- | --- |
| DSA-B1.2 | Conditionals and Boolean Logic | `dsa.values-and-control-flow.conditionals-and-boolean-logic` | DSA-B1.1 Values, Operators and Conditionals | A condition is an expression, so boolean operators and branching sit with values and operators. |
| DSA-B2.1 | Strings | `dsa.sequences.strings` | DSA-B2.2 Strings, Lists and Tuples | Strings, lists and tuples share indexing and slicing, and the one real difference, mutability, is the point of the subconcept. |
| DSA-S1.2 | Nested Data and Copying | `dsa.python-in-depth.nested-data-and-copying` | DSA-S1.1 Memory Model, Frames and Copying | Aliased rows and shallow copies are the memory model applied to nested data. |
| DSA-S2.2 | Special Methods | `dsa.object-oriented-programming.special-methods` | DSA-S2.1 Classes, Instances and Special Methods | Special methods are a small step once a class can be written. |
| DSA-S2.5 | Polymorphism and Abstract Classes | `dsa.object-oriented-programming.polymorphism-and-abstract-classes` | DSA-S2.4 Inheritance and Polymorphism | Overriding a method is polymorphism, and an abstract class is inheritance with a rule attached. |
| DSA-G1.1 | Linear Scan and Running Best | `dsa.searching-and-sorting.linear-scan-and-running-best` | DSA-P3.3 Single-Pass Greedy | A running best is a single-pass greedy with one piece of state, and the Bronze accumulator already covers the plain scan. |
| DSA-G4.2 | Reversal and Rewiring | `dsa.linked-lists.reversal-and-rewiring` | DSA-G4.1 Traversal and Rewiring | Reversal is pointer rewiring with the same three pointers as deletion. |
| DSA-P2.4 | Combine Children and Track a Global Best | `dsa.binary-trees.combine-children-and-track-a-global-best` | DSA-P2.2 DFS Return Values | Tracking a best-so-far answer is a return value plus one variable. |
| DSA-D1.1 | Sorted k-Sum | `dsa.two-pointers-and-windows.sorted-k-sum` | DSA-P1.2 Sorting and Sort-First Problems | A three-element sum is sorting first plus the converging pair search from Gold, so it sits with sorting in Platinum. |
| DSA-D2.2 | Interval Scheduling and Sweep | `dsa.intervals.interval-scheduling-and-sweep` | DSA-D2.1 Interval Merging and Scheduling | Scheduling by end time uses the same sort-then-sweep as merging. |
| DSA-D3.1 | Nested Decoding and Stack Machines | `dsa.stacks.nested-decoding-and-stack-machines` | DSA-G5.1 Stack Matching and Evaluation | A stack machine and saved context extend the same push and pop as bracket matching. |
| DSA-D4.1 | Multi-Step List Surgery | `dsa.linked-lists.multi-step-list-surgery` | DSA-G4.3 Fast and Slow Pointers | Multi-step list problems are the middle, a reversal and a merge in sequence. |
| DSA-D6.1 | Top K | `dsa.heaps.top-k` | DSA-P3.4 Heaps and Top K | "Top k" is the heap trigger itself, so it belongs with the heap. |
| DSA-D7.2 | Grid BFS and Multi-Source Distance | `dsa.grids.grid-bfs-and-multi-source-distance` | DSA-D7.1 Grid Traversal | Neighbours, bounds and visited marking are identical, and the choice between the two traversals is the skill. |
| DSA-M1.4 | Union-Find | `dsa.graphs.union-find` | DSA-M1.1 Graph Traversal and Connectivity | It held one problem, and its trigger, connectivity, is the trigger of graph traversal. |
| DSA-M1.5 | State-Space BFS | `dsa.graphs.state-space-bfs` | DSA-M1.1 Graph Traversal and Connectivity | It held one problem, and a state-space search is breadth-first search on a graph that is generated as it is explored. |
| DSA-M2.2 | Permutations and Constraint Placement | `dsa.backtracking.permutations-and-constraint-placement` | DSA-M2.1 Backtracking | Subsets, permutations and grid paths all use one choose, explore and un-choose template. |
| DSA-M3.3 | Two-Sequence DP | `dsa.dynamic-programming.two-sequence-dp` | DSA-M3.2 Two-Dimensional DP | A table over two prefixes is filled the same way as a table over a grid. |
| DSA-M3.5 | State-Machine DP | `dsa.dynamic-programming.state-machine-dp` | DSA-M3.1 Decision DP on a Sequence | It held one problem, and keeping one value per state is a small extension of decision DP that House Robber already shows. |
| DSA-M6.1 | Binary Search on the Answer | `dsa.binary-search.binary-search-on-the-answer` | DSA-D5.1 Binary Search Beyond a Sorted Array | It held one problem, and searching a range of answers is the same first-true boundary search as on a rotated array. |
| DSA-M9.1 | Tree Construction and Structure | `dsa.trees.tree-construction-and-structure` | DSA-P2.1 Tree Traversals | It held one problem, and rebuilding a tree from its traversals is the traversal orders put to work. |
| SD-G1.2 | TCP versus UDP | `system-design.networking-fundamentals.tcp-versus-udp` | SD-G1.1 Request Lifecycle and Transport | The transport is one step of the request lifecycle. |
| SD-G2.3 | API Security Basics | `system-design.api-design.api-security-basics` | SD-G2.2 API Patterns and Security | Identity, permission and rate limiting are API patterns from the same article. |
| SD-P1.3 | Deadlock | `system-design.concurrency.deadlock` | SD-P1.2 Synchronisation and Deadlock | Deadlock comes from taking locks, so it sits with the primitives that take them. |
| SD-P2.1 | Stateless Services and Horizontal Scaling | `system-design.scaling-a-service.stateless-services-and-horizontal-scaling` | SD-P2.2 Scaling Out and Load Balancing | A load balancer only helps a service that is stateless. |
| SD-D1.2 | Entities, Interface and High-Level Design | `system-design.delivery-framework.entities-interface-and-high-level-design` | SD-D1.1 Delivery Framework | Requirements and high-level design are two halves of one framework. |
| SD-D2.4 | Consistent Hashing | `system-design.core-concepts.consistent-hashing` | SD-D2.3 Sharding and Consistent Hashing | Consistent hashing is one way to assign keys to shards. |
| SD-D3.3 | Gateways and the Edge | `system-design.building-blocks.gateways-and-the-edge` | SD-P2.2 Scaling Out and Load Balancing | A gateway is one more box at the edge, next to the load balancer. |
| SD-D3.4 | Choosing a Database | `system-design.building-blocks.choosing-a-database` | SD-P4.2 Data Models and Choosing a Database | Choosing a database is choosing a data model from the access patterns. |
| SD-D4.1 | Read-Heavy Lookup Service | `system-design.small-designs.read-heavy-lookup-service` | SD-D4.4 Small Designs | One product each was too fine, and the three designs share the same skills. |
| SD-D4.2 | File Storage and Sync | `system-design.small-designs.file-storage-and-sync` | SD-D4.4 Small Designs | One product each was too fine, and the three designs share the same skills. |
| SD-D4.3 | Local Search and Inventory | `system-design.small-designs.local-search-and-inventory` | SD-D4.4 Small Designs | One product each was too fine, and the three designs share the same skills. |
| SD-M1.2 | Scaling Writes | `system-design.scaling-patterns.scaling-writes` | SD-M1.1 Scaling Reads and Writes | Reads and writes are scaled with the same blocks from Diamond, applied in a set order. |
| SD-M2.3 | Multi-Step Processes | `system-design.realtime-and-asynchronous-patterns.multi-step-processes` | SD-M2.2 Long-Running and Multi-Step Work | A saga is a long-running job with more than one step, and both rest on queues, retries and idempotent work. |
| SD-M4.1 | Handling Large Blobs | `system-design.data-shape-patterns.handling-large-blobs` | SD-D3.1 Blob Storage and CDN | Presigned URLs, multipart uploads and a CDN were already the content of the Diamond subconcept. |
| SD-M5.1 | Redis | `system-design.technology-deep-dives.redis` | SD-M6.1 Redis, Rate Limiters and Caches | Rate limiters, caches and locks are the main uses of Redis, so the technology sits with the components built on it. |
| SD-M5.2 | Kafka | `system-design.technology-deep-dives.kafka` | SD-D3.2 Queues and Streams | Partitions, offsets and consumer groups are the stream half of the Diamond subconcept on queues and streams. |
| SD-M5.4 | Elasticsearch | `system-design.technology-deep-dives.elasticsearch` | SD-M5.3 Databases and Search in Depth | A search store is one more specialised database to choose among. |

## Coverage

The LeetCode problems were chosen against two public lists, both fetched on 2026-12-13.
NC in the tables means NeetCode 150, and TI means LeetCode's Top Interview 150.
The two lists share 77 problems.
System design has no LeetCode problems, so the table covers the DSA track only.

| Tier | Scope | Subconcepts | With no LeetCode problem | Problems | Easy | Medium | Hard | In NC | In TI | In either |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Bronze | v1 | 7 | 7 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| Silver | v1 | 8 | 8 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| Gold | v1 | 11 | 2 | 24 | 14 | 10 | 0 | 18 | 18 | 22 |
| Platinum | v1 | 11 | 0 | 24 | 8 | 16 | 0 | 20 | 15 | 21 |
| Diamond | v1 | 8 | 0 | 17 | 1 | 16 | 0 | 15 | 11 | 16 |
| Master | v1 | 11 | 0 | 26 | 0 | 26 | 0 | 24 | 17 | 26 |
| Challenger | post-v1 | 10 | 1 | 17 | 0 | 0 | 17 | 16 | 9 | 16 |
| Bronze to Diamond | v1 | 45 | 17 | 65 | 23 | 42 | 0 | 53 | 44 | 59 |
| Bronze to Master | v1 | 56 | 17 | 91 | 23 | 68 | 0 | 77 | 61 | 85 |
| All tiers | both | 66 | 18 | 108 | 23 | 68 | 17 | 93 | 70 | 101 |

- The path from Bronze to Diamond uses 65 LeetCode problems, against a budget of fewer than 100.
- Master adds 26 more, against a budget of about 30, so v1 uses 91.
- Challenger, which is post-v1, adds 17.
- Of the 91 v1 problems, 77 are in NeetCode 150, 61 are in Top Interview 150, and 85 are in at least one of them.
- Of all 108 problems, 93 are in NeetCode 150, 70 are in Top Interview 150, and 101 are in at least one of them.
- Read the other way, v1 covers 77 of the 150 NeetCode problems and 61 of the 150 Top Interview problems.
- 7 problems are in neither list, and each is kept for a stated reason.

| # | Problem | Subconcept | Why it is kept |
| --- | --- | --- | --- |
| 349 | Intersection of Two Arrays | DSA-G2.1 | `PLAN.md` names it as one of the two problems that define Hash Tracking. |
| 394 | Decode String | DSA-G5.1 | It is the cleanest example of saved context, and Hello Interview has a free page that walks through it. |
| 912 | Sort an Array | DSA-P1.2 | It is the plainest request to write a sort, with no other structure in the way. |
| 303 | Range Sum Query - Immutable | DSA-P3.1 | It is the plainest range-sum query. |
| 643 | Maximum Average Subarray I | DSA-P3.2 | It is the plainest fixed window. |
| 560 | Subarray Sum Equals K | DSA-D9.1 | It is the standard example of a prefix sum with a dictionary. |
| 460 | LFU Cache | DSA-C3.2 | It defines the Hard Design subconcept. |

## Visualisations

### What Hello Interview does

This is what I observed on [Two-Pointer Overview](https://www.hellointerview.com/learn/code/two-pointers/overview), [Depth-First Search Fundamentals](https://www.hellointerview.com/learn/code/depth-first-search/fundamentals) and [Variable Length Sliding Window](https://www.hellointerview.com/learn/code/sliding-window/variable-length) on 2026-12-12.

- Each visualisation is a panel with the solution code on top and a drawing of the algorithm's state below it.
- The run is cut into numbered steps, and a counter shows the current step out of the total.
- On each step the line of code that just ran is highlighted, the drawing updates, and a short caption names the action.
- The drawing shows the data structure and the variables that point into it: array cells with labelled pointers, a bracket over the current pair or window with its computed value, a dictionary next to the array, tree nodes that change shade as they are visited.
- For recursion, each active call is a separate card of code stacked on the others, and each card highlights its own current line.
- The controls are play, step back, step forward, a scrub bar and a speed setting.
- Most panels offer preset inputs, an input editor and a reset.
- The sidebar marks some problem pages with a lock, and those pages are gated.

### What prepair keeps and what it changes

- prepair keeps the three linked parts: highlighted code line, state drawing, one-line caption.
- prepair keeps discrete numbered steps, presets and the scrub bar.
- prepair drops the play button and the speed setting.
  The player steps with the arrow keys or the buttons, and nothing moves on its own.
- A step changes the drawing in one move.
  There is no looping or idle animation.
- prepair adds a prediction mode for drills.
  Before a step is revealed the player answers a question about it, such as "which pointer moves" or "what is in the set now", and the reveal marks the answer.
- Every view is a display.
  The player never draws on one.
  In prediction mode the player answers by typing a value or choosing an option, and that holds for the `system` view as well.
- A visualisation is data, not code.
  It is a frozen list of step records produced once by running an instrumented reference solution on a preset input.
  Each record holds the code line, the caption, the state of each view, and an optional prediction question.

### The stepper shell

Every visualisation sits in the same shell.

- A code pane with the current line highlighted, and for recursion one pane per active call.
- One or two state views from the table below.
- A caption line.
- A step counter, back and forward buttons, a scrub bar, a preset picker and a reset.
- A free mode, used in primers, where the input can be edited.
- A prediction mode, used in drills, where the input is fixed and each step can carry a question.

### View types

| Type | Shows | A step changes | Example |
| --- | --- | --- | --- |
| `frames` | The call stack as frames of names, and the objects those names refer to, joined by arrows. | One binding, one object's contents, or one frame pushed or popped. | Aliasing in Bronze, class instances in Silver, recursion in Platinum. |
| `sequence` | A row of indexed cells for a list, string, stack, queue or deque, with labelled pointers, a shaded range and a strip of scalar variables. | One pointer move, one cell written, or one cell added or removed at an end. | Two pointers, sliding window, binary search, monotonic stack. |
| `mapping` | Keyed rows: a dictionary, a set, a counter or a database table. | One row inserted, updated, read or deleted. | The seen set in Hash Tracking, a frequency map, an idempotency table. |
| `linked-list` | Nodes joined by arrows, with labelled pointers and an optional cycle. | One pointer move or one arrow redirected. | Reversal, fast and slow pointers. |
| `tree` | A rooted tree with node states and a value beside each node. Also used for heaps, tries, class hierarchies and recursion trees. | One node entered, finished, added or swapped. | Traversals, DFS return values, heap sift, backtracking. |
| `grid` | A two-dimensional table of cells with states and values. Used for matrices, maps and DP tables. | One cell visited, filled or swapped. | Flood fill, grid BFS, grid DP. |
| `graph` | Nodes and edges with node states and edge labels. | One edge followed or one node's label updated. | Topological sort, Dijkstra, wait-for graphs. |
| `intervals` | Bars on a number line. | One bar taken, merged, kept or dropped. | Merge intervals, scheduling. |
| `lanes` | Parallel timelines, one per thread, client, server or transaction, with messages between them. | One action in one lane or one message between lanes. | Race conditions, the TCP handshake, sagas. |
| `system` | A system diagram of clients, services and stores, with a request moving along the arrows and the stored data shown inside each store. | One hop of a request or one change to stored data. | Cache-aside, presigned upload, fan-out. |
| `keyspace` | Keys assigned to nodes, shards or partitions, drawn as a ring or as ranges, with a load bar per node. | One key placed or one node added or removed. | Consistent hashing, sharding, load balancing. |

### Which subconcepts use each type

| Type | Subconcepts that use it |
| --- | --- |
| `frames` | DSA-B1.1, DSA-B1.3, DSA-B2.3, DSA-B3.1, DSA-B3.2, DSA-S1.1, DSA-S2.1, DSA-S2.3, DSA-S2.4, DSA-S3.2, DSA-S4.1, DSA-G6.1, DSA-P1.1, DSA-P2.1, DSA-P2.2, DSA-P2.3, DSA-C2.4, SD-G3.1 |
| `sequence` | DSA-B1.3, DSA-B2.2, DSA-B4.1, DSA-S1.3, DSA-S3.1, DSA-S4.1, DSA-G1.2, DSA-G1.3, DSA-G2.1, DSA-G2.2, DSA-G2.3, DSA-G3.1, DSA-G3.2, DSA-G5.1, DSA-P1.2, DSA-P2.6, DSA-P3.1, DSA-P3.2, DSA-P3.3, DSA-P3.4, DSA-D1.2, DSA-D3.2, DSA-D5.1, DSA-D7.1, DSA-D9.1, DSA-M1.1, DSA-M4.1, DSA-M7.1, DSA-C1.1, DSA-C1.2, DSA-C2.1, DSA-C3.3, SD-D3.2 |
| `mapping` | DSA-B4.1, DSA-G2.1, DSA-G2.2, DSA-G2.3, DSA-P3.2, DSA-D1.2, DSA-D9.1, DSA-M1.2, DSA-M1.3, DSA-M8.1, DSA-C1.1, DSA-C3.2, SD-G4.1, SD-G4.2, SD-P4.1, SD-P4.2, SD-M3.1, SD-M5.3, SD-M6.1, SD-C2.1, SD-C2.2, SD-C3.1 |
| `linked-list` | DSA-G4.1, DSA-G4.3, DSA-M8.1, DSA-C1.3, DSA-C3.2 |
| `tree` | DSA-P1.2, DSA-P2.1, DSA-P2.2, DSA-P2.3, DSA-P2.5, DSA-P2.6, DSA-P3.4, DSA-D10.1, DSA-M2.1, DSA-M5.1, DSA-M7.1, DSA-C1.3, DSA-C2.3, DSA-C2.4, SD-P4.1 |
| `grid` | DSA-D7.1, DSA-D8.1, DSA-D10.1, DSA-M2.1, DSA-M3.1, DSA-M3.2, DSA-M3.4, DSA-C2.2, DSA-C2.3, DSA-C3.1, SD-M4.2, SD-C1.1 |
| `graph` | DSA-M1.1, DSA-M1.2, DSA-M1.3, DSA-C2.2, SD-P1.2 |
| `intervals` | DSA-D2.1, DSA-C3.1 |
| `lanes` | SD-G1.1, SD-G1.3, SD-G3.1, SD-G3.2, SD-G4.2, SD-P1.1, SD-P1.2, SD-P2.3, SD-P3.1, SD-D2.2, SD-M2.1, SD-M2.2, SD-M3.1, SD-C1.3, SD-C2.1, SD-C2.3, SD-C3.1 |
| `system` | SD-G2.1, SD-G2.2, SD-P2.2, SD-P2.3, SD-P4.2, SD-D1.1, SD-D2.1, SD-D2.2, SD-D3.1, SD-D3.2, SD-D4.4, SD-M1.1, SD-M2.1, SD-M2.2, SD-C1.1, SD-C1.2, SD-C2.2, SD-C2.3, SD-C3.2 |
| `keyspace` | SD-P2.2, SD-D2.3, SD-M1.1, SD-M4.2, SD-M5.3, SD-M6.1 |

### Build order

`sequence`, `mapping` and `frames` cover every Bronze, Silver and Gold subconcept of the DSA track except the linked list subconcepts, and they cover the first fixture.
`linked-list` and `tree` come next, for the rest of Gold and for Platinum.
`grid` and `intervals` are needed from Diamond, and `graph` from Master.
The system design track needs `lanes` and `system` from Gold and `keyspace` from Platinum.

## Code tracing by tier

Code tracing is a drill type in every DSA subconcept, and it also appears in placement, promotion and defence games.
Every tracing attempt carries a tag from the table below, so the attempts can later move to the AI-assisted assessment track.
Each tier adds one new source of difficulty and keeps the earlier ones.

| Tier | What is traced | Size | The player reports | New source of difficulty | Tag |
| --- | --- | --- | --- | --- | --- |
| Bronze | One function or one top-level block. | 5 to 15 lines. | The final value of each name and what is printed. | Loop bounds, slicing, integer division, and one alias. | `trace:single-function` |
| Silver | Several classes in one file, with a short driver. | 30 to 60 lines, 2 to 4 classes. | The printed output and the attributes of each object at a marked line. | Method lookup through inheritance, `super()`, special methods, class against instance attributes, mutable defaults, exceptions that cross frames. | `trace:multi-class` |
| Gold | Several files that import each other, and pointer code on linked lists. | 2 to 4 files, 60 to 100 lines in total. | The printed output in order, and the list structure after each rewiring. | Import order, module-level state, the main guard, `next` references, a set or dictionary that changes during a scan. | `trace:multi-file` |
| Platinum | Recursive functions and tree traversals. | 10 to 30 lines with a small input tree. | The call stack at the deepest point, the order of visits, and the value each call returns. | Depth, values returned up against values passed down, a queue in level order. | `trace:recursion` |
| Diamond | Iterative algorithms that carry state. | 15 to 40 lines. | The auxiliary structure at chosen steps: the window and its dictionary, the stack of waiting indices, the heap, the BFS queue. | An invariant that must hold at every step, and a seeded bug to find. | `trace:stateful` |
| Master | Table-filling and graph algorithms, and a small codebase with a failing test. | 30 to 60 lines, or 4 to 6 files of about 150 lines. | A DP table, a distance table with the heap, the path of a backtracking search, or which test fails and why. | Two structures that must stay in step, pruning, and code the player did not write and has not seen. | `trace:algorithm`, `trace:codebase` |
| Challenger | Hard solutions and unfamiliar idiomatic Python, against the clock. | 40 to 80 lines. | The state at chosen steps, the complexity, and the one line that is wrong or slow. | Interacting invariants such as two heaps or a monotonic deque, generators, closures, decorators, and a time limit. | `trace:hard`, `trace:speed` |

### How a tracing drill is marked

- The player types the value asked for, and the app compares it with the recorded value.
- A trace has between three and eight checkpoints, and the score is the fraction answered correctly.
- In prediction mode the same step records drive the visualisation, so a wrong answer can be replayed against the correct state.
- A trace used in a promotion game is one the player has not been served before.

### Sample shapes

These are descriptions of the shape of a drill at each tier, not finished drills.

- Bronze: a loop appends to a list through one name while a second name refers to the same list, and the player gives both names' values at the end.
- Silver: `Animal`, `Dog(Animal)` and `Puppy(Dog)` each define or inherit `speak` and `describe`, where `describe` calls `self.speak()`, and the player gives the output for one instance of each.
- Gold: `config.py` holds a module-level list, `registry.py` appends to it at import time, and `main.py` imports both in a given order and prints the list twice.
- Platinum: a function returns the height of a tree, and the player writes the returned value beside each of seven nodes and the stack contents at the deepest call.
- Diamond: a variable-length window scans a string with a count dictionary, and the player gives `start`, `end` and the dictionary at four marked steps, then finds the line where `if` should be `while`.
- Master: Dijkstra runs on a five-node graph, and the player gives the heap and the distance table after each pop.
- Challenger: a sliding-window maximum uses a deque of indices, and the player gives the deque at five steps in under four minutes and states why the total work is linear.

## DSA track: subconcept outlines

### DSA: Bronze

Certifies: Python syntax, lists versus tuples, and simple code tracing.
Bronze has no LeetCode problems.
Practice is an in-app exercise set that runs in the Python runner against hidden tests.

#### DSA-B1.1 Values, Operators and Conditionals

- Content ID: `dsa.values-and-control-flow.values-types-and-operators`.
- Subtier: Bronze 1.
- Triggers: "what type is the result", "integer division", "remainder", "either or both", "otherwise".
- Subskills:
  1. Read an assignment as "evaluate the right side, then bind the name".
  2. Predict the type and value of an expression that mixes `int`, `float`, `str` and `bool`.
  3. Use `//` and `%` correctly, including with a negative operand.
  4. Evaluate `and`, `or` and `not` with short-circuiting, and state the truthiness of `0`, `""`, `[]` and `None`.
  5. Trace an `if` / `elif` / `else` chain and name the single branch that runs.
- Drills: trace (5 to 8 lines of assignments followed by a chain, report every final value and the branch taken); predict (the type and value of one expression, and the value of `x or y`); implement (one classification function from a table of rules); scenario (share things out and move a clock on, and write four short rules that need a chain, separate `if` statements, `else` or `or`).
- Visualisation (`frames`): One frame with a row per name; each step runs one line, rebinds one name, or shows the boolean a condition produced before a branch is entered.
- Primer: [Python tutorial: An Informal Introduction to Python](https://docs.python.org/3/tutorial/introduction.html); [Python tutorial: More Control Flow Tools](https://docs.python.org/3/tutorial/controlflow.html).
- Draft from vault notes: `python-values-and-variables`, `python-conditionals-and-boolean-logic`.
- Exercises (in app):
  - Write `to_hms(seconds)` that returns hours, minutes and seconds.
  - Write `is_leap(year)` using only arithmetic and boolean operators.
  - Write `grade(score)` that maps a score to a letter using one chain.
  - Fix a function where two independent `if` statements both run.

#### DSA-B1.3 Loops and Accumulators

- Content ID: `dsa.values-and-control-flow.loops-and-accumulators`.
- Subtier: Bronze 1.
- Triggers: "for each", "total", "count how many", "until", "every pair".
- Subskills:
  1. Choose `for` over `while` when the number of iterations is known, and say why.
  2. List the exact values `range(a, b, step)` produces, including the empty case.
  3. Write the accumulator pattern: initialise, update inside the loop, use after the loop.
  4. Trace nested loops and count how many times the inner body runs.
  5. Predict the effect of `break` and `continue` on the loop variable and the accumulator.
- Drills: trace (a loop with an accumulator, give the value after each iteration); predict (how many times a nested body runs); implement (the body of a counting loop); scenario (count the days until a doubling area fills a pond, and the pairs from two lists that fit a budget).
- Visualisation (`sequence` + `frames`): A pointer walks the sequence one element per step while the frame shows the loop variable and the accumulator changing.
- Primer: [Python tutorial: More Control Flow Tools](https://docs.python.org/3/tutorial/controlflow.html).
- Draft from vault notes: `python-loops`.
- Exercises (in app):
  - Write `count_evens(nums)` without using `len` or `sum`.
  - Write `first_negative(nums)` that stops at the first match.
  - Write `multiplication_table(n)` as a list of rows using nested loops.

#### DSA-B2.2 Strings, Lists and Tuples

- Content ID: `dsa.sequences.lists-and-tuples`.
- Subtier: Bronze 2.
- Triggers: "character at position", "substring", "collection that grows", "fixed record", "use as a dictionary key".
- Subskills:
  1. Index and slice any sequence with positive, negative and omitted bounds.
  2. State which sequences can change: a list can, and a string and a tuple cannot.
  3. Predict the result of `append`, `extend`, `insert`, `pop` and `+` on a list, and explain that a slice is a new list.
  4. Explain why a string method returns a new string, and use `split`, `join`, `strip` and `in`.
  5. Pack and unpack tuples, and say why a tuple can be a dictionary key.
  6. Choose a list or a tuple for a described piece of data.
- Drills: trace (a sequence of list method calls and slices, show the value after each); predict (which lines raise `TypeError` on a string or a tuple); implement (return the minimum and maximum as a tuple in one pass); scenario (take parts of strings and search them, and turn records into a list of spots that can be dictionary keys).
- Visualisation (`sequence`): A sequence is drawn as indexed cells; each step highlights a slice, or inserts, removes or overwrites one list cell, while string and tuple cells stay locked.
- Primer: [Python tutorial: An Informal Introduction to Python](https://docs.python.org/3/tutorial/introduction.html); [Python tutorial: Data Structures](https://docs.python.org/3/tutorial/datastructures.html).
- Draft from vault notes: `python-strings`, `python-lists-and-tuples`.
- Exercises (in app):
  - Write `min_max(nums)` returning a tuple.
  - Write `rotate_left(items, k)` that returns a new list.
  - Write `is_palindrome(s)` using a slice, then again using a loop.
  - Write `initials(full_name)`.

#### DSA-B2.3 Mutability and Aliasing

- Content ID: `dsa.sequences.mutability-and-aliasing`.
- Subtier: Bronze 2.
- Triggers: "changes the original", "a copy of", "same object", "modified inside the function".
- Subskills:
  1. Describe two names bound to one list and predict what each prints after a mutation through either name.
  2. Distinguish rebinding a name (`x = x + [1]`) from mutating an object (`x.append(1)`).
  3. Explain `==` against `is` using one example where they differ.
  4. Make an independent copy of a list with a slice or `list()`.
  5. Predict whether a caller sees a change made to an argument inside a function.
- Drills: trace (two aliases and one copy across 8 lines); predict (`a == b` and `a is b` for several pairs); implement (a function that returns a changed copy and leaves its argument alone); scenario (fix two functions whose lists share changes they should not).
- Visualisation (`frames`): Names sit in a frame on the left and objects on the right; each step either moves an arrow (rebinding) or changes the contents of an object (mutation).
- Primer: [Python Programming FAQ](https://docs.python.org/3/faq/programming.html).
- Draft from vault notes: `python-mutability-and-references`.
- Exercises (in app):
  - Write `without_first(items)` that does not change `items`.
  - Write `clear_in_place(items)` that empties the caller's list.
  - Explain in writing why `b = a` followed by `b.sort()` reorders `a`.

#### DSA-B3.1 Functions and Scope

- Content ID: `dsa.functions.functions-and-scope`.
- Subtier: Bronze 3.
- Triggers: "returns", "prints", "takes two arguments", "defined inside".
- Subskills:
  1. Distinguish returning a value from printing it, and state what a function without `return` gives back.
  2. Match arguments to parameters, including default values and keyword arguments.
  3. Trace a call: evaluate arguments, create a frame, run the body, return to the caller.
  4. State which names are local and which are global at a given line.
- Drills: trace (a function that calls another function); predict (the output when a result is printed twice or never returned); implement (a function body from a docstring with examples); trigger (find the line where `None` enters a calculation); scenario (write one function that prints and one that returns with a default, and fix a list that remembers earlier calls).
- Visualisation (`frames`): A new frame is pushed for each call with its parameters bound; each step runs one line, and the frame is popped with its return value shown.
- Primer: [Python tutorial: More Control Flow Tools](https://docs.python.org/3/tutorial/controlflow.html).
- Draft from vault notes: `python-functions-and-modules`, `function-design-recipe`.
- Exercises (in app):
  - Write `average(nums)` and call it from `above_average(nums)`.
  - Rewrite a function that prints its answer so that it returns it.
  - Write `clamp(x, low=0, high=100)`.

#### DSA-B3.2 Reading Errors

- Content ID: `dsa.functions.reading-errors`.
- Subtier: Bronze 3.
- Triggers: "crashes with", "wrong answer but no error", "works for some inputs", "off by one".
- Subskills:
  1. Classify a failure as a syntax error, a runtime error or a logic error.
  2. Read a traceback bottom-up and name the line and the exception type.
  3. Predict which of `IndexError`, `KeyError`, `TypeError`, `ValueError`, `NameError` or `ZeroDivisionError` a snippet raises.
  4. Find an off-by-one error by tracing the first and last iteration.
- Drills: trace (a loop that fails on its last iteration); predict (the exception type and the line it is raised on); implement (the one-line fix for a given traceback); trigger (name the error class from a description of the symptom).
- Visualisation (`frames`): Stepping stops on the failing line, with the frame showing the values that caused the exception.
- Primer: [Python tutorial: Errors and Exceptions](https://docs.python.org/3/tutorial/errors.html).
- Draft from vault notes: `python-errors-and-debugging`.
- Exercises (in app):
  - Fix three short functions, each with one traceback provided.
  - Fix a function that returns a wrong answer for an empty list.
  - Write two inputs that make a given function fail in different ways.

#### DSA-B4.1 Dictionaries and Sets

- Content ID: `dsa.lookup-structures.dictionaries-and-sets`.
- Subtier: Bronze 3.
- Triggers: "look up by name", "have I seen this before", "unique values", "map each X to its Y".
- Subskills:
  1. Read, add, update and delete dictionary entries, and use `get` to avoid `KeyError`.
  2. Iterate over keys, values and items.
  3. Answer "have I seen this before" with a set, and "what goes with this" with a dictionary.
  4. Explain why keys and set elements must be immutable.
- Drills: trace (a loop that fills a dictionary, show it after each iteration); predict (the length of a set built from a list with repeats); implement (invert a dictionary with unique values); scenario (build a lookup by row and seat, and compare who came on two nights).
- Visualisation (`sequence` + `mapping`): A pointer walks the input and each step inserts or updates one row of the dictionary or set shown beside it.
- Primer: [Python tutorial: Data Structures](https://docs.python.org/3/tutorial/datastructures.html).
- Draft from vault notes: `python-dictionaries`.
- Exercises (in app):
  - Write `word_lengths(words)` mapping each word to its length.
  - Write `unique_in_order(items)` that keeps the first occurrence of each item.
  - Write `lookup(phonebook, name)` that returns `"unknown"` for a missing name.

### DSA: Silver

Certifies: Harder university questions, object-oriented programming, and tracing across several classes.
Silver is still pre-pattern and has no LeetCode problems.
Practice is an in-app exercise set that runs in the Python runner against hidden tests.

#### DSA-S1.1 Memory Model, Frames and Copying

- Content ID: `dsa.python-in-depth.memory-model-and-call-frames`.
- Subtier: Silver 1.
- Triggers: "what does this print after the call", "default argument", "changing one row changed all of them", "deep copy".
- Subskills:
  1. Describe an object as an id, a type and a value, and a variable as a reference to one.
  2. Give the call stack at a given line, with one frame per active call.
  3. Explain argument passing as binding a parameter name to the caller's object.
  4. Predict the behaviour of a mutable default argument across several calls.
  5. Explain why `[[0] * n] * m` creates one row referenced m times.
  6. Distinguish a shallow copy from a deep copy by which inner objects are shared.
- Drills: trace (three nested calls that share one list, then writes into an aliased grid); predict (the output of a function with a `[]` default called three times, and `a[0] is b[0]` after a slice copy and after `copy.deepcopy`); implement (build an m by n grid with independent rows); trigger (decide whether a surprising output comes from rebinding, mutation or a shared inner object).
- Visualisation (`frames`): Frames stack on the left and objects sit on the right; each step pushes or pops a frame, moves an arrow, or changes an object.
- Primer: [Python Programming FAQ](https://docs.python.org/3/faq/programming.html); [Python library: copy](https://docs.python.org/3/library/copy.html).
- Draft from vault notes: `python-memory-model`, `python-mutability-and-references`.
- Exercises (in app):
  - List the frames, and the object each name refers to, for a given 12-line program at a marked line.
  - Fix `add_item(item, bucket=[])`.
  - Write `make_grid(rows, cols, fill)` with independent rows.
  - Write `remove_negatives(nums)` that edits the list in place without skipping elements.

#### DSA-S1.3 Comprehensions and Iteration Tools

- Content ID: `dsa.python-in-depth.comprehensions-and-iteration-tools`.
- Subtier: Silver 1.
- Triggers: "transform every element", "keep only those that", "sorted by", "with its index", "pair up".
- Subskills:
  1. Rewrite a filter-and-map loop as a list, set or dictionary comprehension, and the reverse.
  2. Use `enumerate` and `zip` in place of index arithmetic.
  3. Sort with `sorted(key=...)`, and explain the difference from `list.sort`.
  4. Use `any`, `all`, `sum`, `min` and `max` with a generator expression.
- Drills: trace (a comprehension with a condition and a nested loop); predict (the output of `sorted` with a tuple key); implement (rank names by score, then alphabetically); scenario (number the steps of a recipe and check an order against stock; build an address book from a sign-up sheet and order books by year).
- Visualisation (`sequence`): The input cells are visited one per step, each either dropped by the condition or transformed into a cell of the output list.
- Primer: [Python tutorial: Data Structures](https://docs.python.org/3/tutorial/datastructures.html); [Python how-to: Sorting Techniques](https://docs.python.org/3/howto/sorting.html).
- Draft from vault notes: `python-lists-and-tuples`, `python-dictionaries`.
- Exercises (in app):
  - Write `squares_of_evens(nums)` as one comprehension.
  - Write `top_three(scores)` where `scores` maps names to numbers.
  - Write `all_unique(items)` in one line.

#### DSA-S2.1 Classes, Instances and Special Methods

- Content ID: `dsa.object-oriented-programming.classes-and-instances`.
- Subtier: Silver 2.
- Triggers: "each account has its own", "shared by all instances", "print the object nicely", "compare two objects", "sort these objects".
- Subskills:
  1. Write `__init__`, explain `self`, and create several instances.
  2. Distinguish an instance attribute from a class attribute and predict which one a lookup finds.
  3. Trace a method call as a function call with the instance bound to `self`.
  4. Implement `__repr__` and `__eq__`, and explain the default identity comparison that `__eq__` replaces.
  5. Implement `__lt__` so that instances can be sorted.
  6. Explain why a class that defines `__eq__` needs a matching `__hash__` to be used in a set.
- Drills: trace (two instances mutated through methods, then an expression that dispatches to special methods); predict (`a == b` and `a in [b]` with and without `__eq__`); implement (`__eq__` and `__lt__` for a `Card` class); scenario (a `Loan` whose length changes for every loan at once while its notes stay its own; a `Version` that prints and sorts; a `Username` that ignores capitals in `==`, sets and dictionaries).
- Visualisation (`frames`): Each instance is an object box with its attribute table; each step runs one method line, and an operator in client code jumps to the special method it calls.
- Primer: [Python tutorial: Classes](https://docs.python.org/3/tutorial/classes.html); [Python reference: Data model](https://docs.python.org/3/reference/datamodel.html).
- Draft from vault notes: `object-oriented-programming`, `class-design-recipe`, `python-special-methods`.
- Exercises (in app):
  - Write a `BankAccount` class that rejects overdrafts.
  - Add a class attribute that counts how many accounts exist.
  - Give a `Fraction` class `__eq__`, `__add__` and `__repr__`.
  - Make a `Point` class usable as a dictionary key.

#### DSA-S2.3 Encapsulation and Invariants

- Content ID: `dsa.object-oriented-programming.encapsulation-and-invariants`.
- Subtier: Silver 2.
- Triggers: "must always be true", "should not be set directly", "read-only", "validate before storing".
- Subskills:
  1. State a representation invariant for a class and name the methods that must preserve it.
  2. Use the leading-underscore convention and explain that it signals intent and enforces nothing.
  3. Write a property with a validating setter.
  4. Separate the public interface from the implementation, and change the second without changing the first.
- Drills: trace (a sequence of calls and find the first one that breaks the invariant); predict (which assignment a property setter rejects); implement (a setter that enforces a range); scenario (a `Player` whose level always matches the points and cannot be set).
- Visualisation (`frames`): The object box shows its attributes with the invariant as a check that turns red on the step that violates it.
- Primer: primer written in-app.
- Reference: [Python tutorial: Classes](https://docs.python.org/3/tutorial/classes.html).
- Draft from vault notes: `encapsulation-and-properties`, `representation-invariant`, `class-design-recipe`.
- Exercises (in app):
  - Write a `Temperature` class that cannot go below absolute zero.
  - Write a `SortedList` class whose invariant is that its items stay sorted.
  - Change a class from storing a list to storing a dictionary without changing its public methods.

#### DSA-S2.4 Inheritance and Polymorphism

- Content ID: `dsa.object-oriented-programming.inheritance-and-overriding`.
- Subtier: Silver 2.
- Triggers: "is a kind of", "same as the parent except", "treat them all the same way", "every shape must provide".
- Subskills:
  1. Trace attribute and method lookup from the instance to its class and then to its parents.
  2. Tell apart a method that is inherited, overridden, or extended with `super()`.
  3. Predict which `__init__` runs and which attributes exist afterwards.
  4. Explain how one loop can call the same method on objects of different classes.
  5. Define an abstract base class and say what happens when a subclass omits an abstract method.
  6. Decide between is-a (inheritance) and has-a (composition) for a described relationship.
- Drills: trace (a three-class hierarchy where a parent method calls an overridden method, driven by a loop over mixed instances); predict (the output when `super().__init__()` is missing, and the error from instantiating an abstract class); implement (a subclass that extends one method); scenario (a `Refund` that must pass for a `Payment`; a `Boat` whose motor can be changed).
- Visualisation (`frames`): The instance, its class and the parent classes are drawn as linked boxes; each step highlights the class in which the current lookup succeeded.
- Primer: [Python tutorial: Classes](https://docs.python.org/3/tutorial/classes.html); [Python library: abc](https://docs.python.org/3/library/abc.html).
- Draft from vault notes: `inheritance`, `polymorphism-and-method-overriding`, `abstract-base-class`.
- Exercises (in app):
  - Write `SavingsAccount(BankAccount)` that adds interest.
  - Write `Shape` with abstract `area`, and `Circle` and `Rectangle`.
  - Write `total_area(shapes)`, then add `Triangle` without changing it.
  - Rewrite an inheritance relationship as composition.

#### DSA-S3.1 Stack and Queue ADTs

- Content ID: `dsa.abstract-data-types.stack-and-queue-adts`.
- Subtier: Silver 3.
- Triggers: "last in, first out", "first come, first served", "most recent", "in arrival order".
- Subskills:
  1. State the operations of a stack and a queue and the order each one removes items.
  2. Implement a stack on a Python list and say why both operations are O(1).
  3. Explain why `list.pop(0)` is O(n) and use `collections.deque` for a queue.
  4. Choose a stack or a queue for a described process.
- Drills: trace (interleaved push and pop calls, show the contents after each); predict (the output order of the same operations on a stack and on a queue); implement (`Queue` using a `deque`); scenario (the order returned books leave a pile; the order bakery customers are served).
- Visualisation (`sequence`): The container is drawn with one open end for a stack or two for a queue; each step adds or removes exactly one cell.
- Primer: [Python tutorial: Data Structures](https://docs.python.org/3/tutorial/datastructures.html); [Python library: collections](https://docs.python.org/3/library/collections.html); Hello Interview: [Stack Overview](https://www.hellointerview.com/learn/code/stack/overview).
- Draft from vault notes: `stack-and-queue`, `abstract-base-class`.
- Exercises (in app):
  - Write a `Stack` class with `push`, `pop`, `peek` and `is_empty`.
  - Write a `Queue` class with the same four operations.
  - Reverse a list using only a stack.

#### DSA-S3.2 Exceptions

- Content ID: `dsa.abstract-data-types.exceptions`.
- Subtier: Silver 3.
- Triggers: "should fail with", "handle the case where", "clean up even if", "invalid input".
- Subskills:
  1. Raise a built-in exception with a useful message.
  2. Trace control flow through `try`, `except`, `else` and `finally`.
  3. Predict how an uncaught exception unwinds through several frames and classes.
  4. Define a custom exception class and catch it by type.
- Drills: trace (an exception raised two calls deep and caught in the outermost frame); predict (which of `except`, `else` and `finally` run); implement (raise `EmptyStackError` from `pop`); scenario (a booking that must fail and a search that may find nothing; a camera import that handles one error, passes on the rest and always closes the camera).
- Visualisation (`frames`): When a line raises, frames pop one per step until a matching handler is found, and the code pane then jumps to it.
- Primer: [Python tutorial: Errors and Exceptions](https://docs.python.org/3/tutorial/errors.html).
- Draft from vault notes: `exceptions`.
- Exercises (in app):
  - Make `Stack.pop` raise a custom error when empty.
  - Write `safe_divide(a, b)` that returns `None` on division by zero.
  - Write `parse_ints(strings)` that skips entries that are not integers.

#### DSA-S4.1 Big-O from Code Structure

- Content ID: `dsa.efficiency.big-o-from-code-structure`.
- Subtier: Silver 3.
- Triggers: "how does it scale", "too slow for large input", "n up to 100000", "nested loop".
- Subskills:
  1. Count the dominant operation of a loop nest and give its order of growth.
  2. Recognise O(log n) from halving, and O(n log n) from a halving loop inside a linear loop or from sorting.
  3. State the cost of common operations: `in` on a list against a set, `append` against `insert(0, x)`, and slicing.
  4. Give the worst-case input for a piece of code.
  5. State space complexity separately from time complexity.
- Drills: trace (count the exact number of inner iterations for a small n); predict (the Big-O of five snippets); implement (replace a list membership test with a set); trigger (name the line that makes a function quadratic).
- Visualisation (`sequence` + `frames`): Each step runs one inner iteration and increments an operation counter, so the player sees the total grow for two input sizes.
- Primer: primer written in-app.
- Reference: [Python wiki: TimeComplexity](https://wiki.python.org/moin/TimeComplexity).
- Draft from vault notes: `time-complexity-and-big-o`, `algorithmic-efficiency-analysis`.
- Exercises (in app):
  - Give the Big-O of ten short functions and justify each in one sentence.
  - Rewrite a quadratic duplicate check to be linear.
  - Write the input that makes a given early-exit loop take the longest.

### DSA: Gold

Certifies: Beginner algorithms, linked lists, tracing across files, and the easiest LeetCode problems.
Gold is where pattern recognition starts.
Each subconcept has at most three LeetCode problems, and an easy comes before a medium.

#### DSA-G1.2 Binary Search Basics

- Content ID: `dsa.searching-and-sorting.binary-search-basics`.
- Subtier: Gold 1.
- Triggers: "sorted", "O(log n)", "first position where", "guess higher or lower".
- Subskills:
  1. State the precondition: the search space is sorted, or a yes/no test flips exactly once across it.
  2. Write the loop with `lo`, `hi` and `mid`, and state what is known about the elements outside `lo..hi`.
  3. Choose between `lo <= hi` and `lo < hi` and explain what `lo` means when each loop ends.
  4. Find a boundary (the first element that is at least the target) as well as an exact match.
  5. Explain O(log n) by counting how many times n can be halved.
- Drills: trace (`lo`, `mid` and `hi` at every iteration for a target that is absent); predict (which loop condition and update pair never terminates); implement (the update of `lo` and `hi` for a first-true search); trigger (pick "sorted" statements out of a mixed list).
- Visualisation (`sequence`): Cells outside `lo..hi` are greyed out; each step computes `mid`, compares, and discards half of the remaining cells.
- Primer: Hello Interview: [Binary Search Overview](https://www.hellointerview.com/learn/code/binary-search/overview); [Python library: bisect](https://docs.python.org/3/library/bisect.html).
- Draft from vault notes: `binary-search`.

| Order | # | Problem | Difficulty | Lists | Why it is here |
| --- | --- | --- | --- | --- | --- |
| 1 | 704 | [Binary Search](https://leetcode.com/problems/binary-search/) | Easy | NC | The bare loop on a sorted array. |
| 2 | 35 | [Search Insert Position](https://leetcode.com/problems/search-insert-position/) | Easy | TI | The boundary form: the first position that is at least the target. |
| 3 | 74 | [Search a 2D Matrix](https://leetcode.com/problems/search-a-2d-matrix/) | Medium | NC, TI | The same search on a grid read as one sorted row, which mixes in index arithmetic. |

#### DSA-G1.3 Elementary Sorting

This subconcept is mechanics, so it has no LeetCode problem.

- Content ID: `dsa.searching-and-sorting.elementary-sorting`.
- Subtier: Gold 1.
- Triggers: "arrange in order", "after sorting", "k-th after ordering", "stable".
- Subskills:
  1. Trace selection sort, insertion sort and bubble sort and show the list after each pass.
  2. State the invariant of each: which part of the list is already sorted.
  3. Give the best and worst case of each and the input that causes it.
  4. Use `sorted` with a key, and say that Python's sort is stable and O(n log n).
  5. Recognise when sorting first turns a hard question into a single scan.
- Drills: trace (the list after each pass of insertion sort); predict (which of three sorts finishes first on nearly sorted input); implement (the inner loop of insertion sort); trigger (spot statements where sorting first is the key step).
- Visualisation (`sequence`): The sorted region is shaded; each step is one comparison or one swap, with the two cells involved highlighted.
- Primer: primer written in-app.
- Reference: [Python how-to: Sorting Techniques](https://docs.python.org/3/howto/sorting.html).
- Draft from vault notes: `selection-sort`, `insertion-sort`, `bubble-sort`.
- Exercises (in app):
  - Write `insertion_sort(nums)` in place.
  - Write `selection_sort(nums)` in place.
  - Sort a list of `(name, score)` tuples by score from high to low, then by name.

#### DSA-G2.1 Hash Tracking

This subconcept is written out in full under [Worked example 1](#worked-example-1-dsa-g21-hash-tracking).

- Content ID: `dsa.arrays.hash-tracking`.
- Subtier: Gold 1.
- Triggers: "seen before", "contains a duplicate", "appears in both", "distinct", "is it in the list".
- Subskills:
  1. Hear the trigger and name a set before writing code.
  2. Explain why a set answers membership in O(1) on average and a list takes O(n).
  3. Write the seen-set scan with the check before the add.
  4. Answer two-collection questions with set operations and a deduplicated result.
  5. Compare the set solution with sorting and with brute force for given constraints.
  6. Say when a set is not enough: counts or positions need a dictionary.
- Drills: trace (set contents after each element); predict (output when the add comes before the check); implement (the two lines inside the scan loop); trigger (pick the hash tracking statements out of six).
- Visualisation (`sequence` + `mapping`): A pointer moves across the array; each step is either a membership check against the set or an insertion into it.
- Primer: primer written in-app.
- Reference: [Python tutorial: Data Structures](https://docs.python.org/3/tutorial/datastructures.html).
- Draft from vault notes: `hash-table`, `python-dictionaries`.

| Order | # | Problem | Difficulty | Lists | Why it is here |
| --- | --- | --- | --- | --- | --- |
| 1 | 217 | [Contains Duplicate](https://leetcode.com/problems/contains-duplicate/) | Easy | NC | The bare seen-set scan. |
| 2 | 349 | [Intersection of Two Arrays](https://leetcode.com/problems/intersection-of-two-arrays/) | Easy | neither | Two collections, with a deduplicated result. |
| 3 | 128 | [Longest Consecutive Sequence](https://leetcode.com/problems/longest-consecutive-sequence/) | Medium | NC, TI | Set membership in place of sorting, with a rule for where to start counting. |

#### DSA-G2.2 Frequency Counting

- Content ID: `dsa.arrays.frequency-counting`.
- Subtier: Gold 1.
- Triggers: "how many times", "anagram", "most common", "can be built from the letters of", "appears exactly once".
- Subskills:
  1. Build a count dictionary in one pass with `get` or `collections.Counter`.
  2. Compare two count dictionaries to decide whether one collection can be formed from another.
  3. Make a second pass over the input, in order, to find the first element with a given count.
  4. Use a fixed array of 26 counts for lowercase letters and say when it beats a dictionary.
  5. Explain why counting is O(n) and sorting to compare is O(n log n).
- Drills: trace (the count dictionary after each character); predict (`Counter(a) == Counter(b)` and `Counter(a) - Counter(b)` for given strings); implement (build a frequency map without `Counter`); trigger (separate "need counts" statements from "need membership" ones).
- Visualisation (`sequence` + `mapping`): A pointer moves across the string; each step increments one row of the count table, and a second pass highlights the row being read.
- Primer: primer written in-app.
- Reference: [Python library: collections](https://docs.python.org/3/library/collections.html).
- Draft from vault notes: `hash-table`, `python-dictionaries`.

| Order | # | Problem | Difficulty | Lists | Why it is here |
| --- | --- | --- | --- | --- | --- |
| 1 | 242 | [Valid Anagram](https://leetcode.com/problems/valid-anagram/) | Easy | NC, TI | Two count tables compared. |
| 2 | 49 | [Group Anagrams](https://leetcode.com/problems/group-anagrams/) | Medium | NC, TI | A count signature used as a dictionary key, which mixes counting with grouping. |

#### DSA-G2.3 Complement and Index Lookup

- Content ID: `dsa.arrays.complement-and-index-lookup`.
- Subtier: Gold 2.
- Triggers: "two numbers that add up to", "pair with difference", "return the indices", "maps one-to-one", "within k positions".
- Subskills:
  1. Turn "find a pair" into "for each element, have I already seen its partner".
  2. Store value to index in a dictionary, and check for the partner before storing the current element.
  3. Explain why checking before storing prevents an element from pairing with itself.
  4. Keep two dictionaries to verify a one-to-one mapping in both directions.
  5. Compare with the sorted two-pointer solution and say which one keeps the original indices.
- Drills: trace (the dictionary and the lookup result at each index); predict (the output when the store comes before the check and the target is twice an element); implement (the lookup-then-store step); trigger (decide between a set, a count dictionary and an index dictionary).
- Visualisation (`sequence` + `mapping`): Each step computes the partner of the current cell, looks it up in the value-to-index table, and either returns or inserts the current cell.
- Primer: primer written in-app.
- Draft from vault notes: `hash-table`.

| Order | # | Problem | Difficulty | Lists | Why it is here |
| --- | --- | --- | --- | --- | --- |
| 1 | 1 | [Two Sum](https://leetcode.com/problems/two-sum/) | Easy | NC, TI | The partner lookup, storing each value with its index. |
| 2 | 205 | [Isomorphic Strings](https://leetcode.com/problems/isomorphic-strings/) | Easy | TI | A mapping that must be checked in both directions. |

#### DSA-G3.1 Converging Pointers

- Content ID: `dsa.two-pointers.converging-pointers`.
- Subtier: Gold 2.
- Triggers: "sorted" together with "pair", "palindrome", "reverse in place", "from both ends".
- Subskills:
  1. Place one pointer at each end and state the loop condition.
  2. Explain which pointer moves and why the skipped pairs can never be answers.
  3. Use the sorted order to justify O(n) time and O(1) space against the O(n^2) pair check.
  4. Handle skipping characters or elements that should be ignored.
  5. Say why this needs sorted input and what to use when the input is not sorted.
- Drills: trace (`left`, `right` and the compared values at every step); predict (the result when the loop uses `<=` instead of `<`); implement (the pointer move for a sum that is too small or too large); trigger (choose between converging pointers and complement lookup).
- Visualisation (`sequence`): Two labelled pointers start at the ends; each step shows the value computed from the pair and moves exactly one pointer inward.
- Primer: Hello Interview: [Two-Pointer Overview](https://www.hellointerview.com/learn/code/two-pointers/overview); Hello Interview: [Two Sum (Sorted Array)](https://www.hellointerview.com/learn/code/two-pointers/two-sum); Hello Interview: [Container With Most Water](https://www.hellointerview.com/learn/code/two-pointers/container-with-most-water).

| Order | # | Problem | Difficulty | Lists | Why it is here |
| --- | --- | --- | --- | --- | --- |
| 1 | 125 | [Valid Palindrome](https://leetcode.com/problems/valid-palindrome/) | Easy | NC, TI | Two ends moving inward, skipping characters that do not count. |
| 2 | 167 | [Two Sum II - Input Array Is Sorted](https://leetcode.com/problems/two-sum-ii-input-array-is-sorted/) | Medium | NC, TI | The sorted-pair trigger, and the argument for which pointer moves. |
| 3 | 11 | [Container With Most Water](https://leetcode.com/problems/container-with-most-water/) | Medium | NC, TI | Converging pointers on input that is not sorted, where the pointer on the shorter side is the one that moves. |

#### DSA-G3.2 Read and Write Pointers

- Content ID: `dsa.two-pointers.read-and-write-pointers`.
- Subtier: Gold 2.
- Triggers: "in place", "remove all occurrences", "move to the end", "merge two sorted", "is a subsequence of".
- Subskills:
  1. Keep a write pointer for the next kept position and a read pointer that scans every element.
  2. State the invariant: everything before the write pointer is final.
  3. Walk two sequences with one pointer each and advance the correct one.
  4. Merge from the back when the destination array has spare room at the end.
  5. Explain why the result is O(1) extra space.
- Drills: trace (the array and both pointers after each step); predict (what is left beyond the write pointer); implement (the keep-or-skip step); trigger (separate same-direction pointer statements from converging ones).
- Visualisation (`sequence`): A read pointer advances every step and a write pointer advances only when a cell is kept, with the finished prefix shaded.
- Primer: Hello Interview: [Move Zeroes](https://www.hellointerview.com/learn/code/two-pointers/move-zeroes); Hello Interview: [Sort Colors](https://www.hellointerview.com/learn/code/two-pointers/sort-colors).

| Order | # | Problem | Difficulty | Lists | Why it is here |
| --- | --- | --- | --- | --- | --- |
| 1 | 26 | [Remove Duplicates from Sorted Array](https://leetcode.com/problems/remove-duplicates-from-sorted-array/) | Easy | TI | One read pointer and one write pointer over the same array. |
| 2 | 88 | [Merge Sorted Array](https://leetcode.com/problems/merge-sorted-array/) | Easy | TI | Two inputs and a write pointer that fills from the back. |

#### DSA-G4.1 Traversal and Rewiring

- Content ID: `dsa.linked-lists.traversal-and-deletion`.
- Subtier: Gold 3.
- Triggers: "singly linked list", "remove nodes that", "merge two sorted lists", "reverse the list".
- Subskills:
  1. Walk a list with `while node` and say what `node` is when the loop ends.
  2. Delete a node by rewiring the `next` reference of the node before it.
  3. Use a dummy head so that changing the first node needs no special case.
  4. Build a new list by appending to a tail pointer.
  5. Reverse a list with `prev`, `curr` and `nxt`, saving `nxt` before overwriting `curr.next`.
  6. Compare with an array: O(1) insert or delete once positioned, and O(n) to reach a position.
- Drills: trace (every `next` reference after each line of a deletion and of a reversal); predict (the list that results when `nxt` is not saved); implement (the four lines of the reversal loop); trigger (decide whether a statement needs the previous node, a dummy head or a reversal).
- Visualisation (`linked-list`): Nodes are boxes joined by arrows with labelled pointers; each step moves one pointer or redirects one arrow.
- Primer: Hello Interview: [Linked List Overview](https://www.hellointerview.com/learn/code/linked-list/overview); Hello Interview: [Swap Nodes in Pairs](https://www.hellointerview.com/learn/code/linked-list/swap-nodes-in-pairs).
- Draft from vault notes: `linked-list`, `array-vs-linked-list`.
- Exercises (in app):
  - Write `delete_value(head, x)` with a dummy head.
  - Write `reverse(head)` with a loop.
  - Write `reverse(head)` with recursion.

| Order | # | Problem | Difficulty | Lists | Why it is here |
| --- | --- | --- | --- | --- | --- |
| 1 | 206 | [Reverse Linked List](https://leetcode.com/problems/reverse-linked-list/) | Easy | NC | The three-pointer loop that flips each arrow. |
| 2 | 21 | [Merge Two Sorted Lists](https://leetcode.com/problems/merge-two-sorted-lists/) | Easy | NC, TI | A dummy head and a tail pointer that builds a new list. |
| 3 | 2 | [Add Two Numbers](https://leetcode.com/problems/add-two-numbers/) | Medium | NC, TI | Building with a tail pointer while carrying state from node to node. |

#### DSA-G4.3 Fast and Slow Pointers

- Content ID: `dsa.linked-lists.fast-and-slow-pointers`.
- Subtier: Gold 3.
- Triggers: "cycle", "middle of the list", "n-th from the end", "reorder the list".
- Subskills:
  1. Move one pointer two steps and the other one step, and state where the slow one is when the fast one finishes.
  2. Explain why the two pointers must meet if there is a cycle.
  3. Create a fixed gap between two pointers to find a node counted from the end.
  4. Break a multi-step list problem into known steps: find the middle, reverse the second half, then compare or interleave.
  5. Cut the list at the middle so that no cycle is left behind.
  6. Compare with storing visited nodes in a set: same time, O(1) space instead of O(n).
- Drills: trace (the positions of both pointers at each step on a list with a cycle); predict (which node is "the middle" for an even length under two loop conditions); implement (the loop that finds the middle); trigger (choose between a seen set and two pointers when space is limited).
- Visualisation (`linked-list`): Two labelled pointers advance at different speeds along the nodes, and a cycle is drawn as an arrow back to an earlier node.
- Primer: Hello Interview: [Linked List Cycle](https://www.hellointerview.com/learn/code/linked-list/linked-list-cycle); Hello Interview: [Palindrome Linked List](https://www.hellointerview.com/learn/code/linked-list/palindrome-linked-list); Hello Interview: [Remove Nth Node From End of List](https://www.hellointerview.com/learn/code/linked-list/remove-nth-node-from-end-of-list); Hello Interview: [Reorder List](https://www.hellointerview.com/learn/code/linked-list/reorder-list).
- Draft from vault notes: `linked-list`.
- Exercises (in app):
  - Write `middle(head)` and state which node it returns for an even length.
  - Write `kth_from_end(head, k)` in one pass.
  - Write `has_cycle(head)` twice, once with a set and once with two pointers.

| Order | # | Problem | Difficulty | Lists | Why it is here |
| --- | --- | --- | --- | --- | --- |
| 1 | 141 | [Linked List Cycle](https://leetcode.com/problems/linked-list-cycle/) | Easy | NC, TI | Two speeds that meet if there is a cycle. |
| 2 | 19 | [Remove Nth Node From End of List](https://leetcode.com/problems/remove-nth-node-from-end-of-list/) | Medium | NC, TI | A fixed gap between two pointers, plus a dummy head for the deletion. |
| 3 | 143 | [Reorder List](https://leetcode.com/problems/reorder-list/) | Medium | NC | Find the middle, reverse the second half and interleave, which uses every linked list skill so far. |

#### DSA-G5.1 Stack Matching and Evaluation

- Content ID: `dsa.stacks.stack-matching`.
- Subtier: Gold 3.
- Triggers: "matching brackets", "nested", "cancel the previous", "evaluate the expression", "repeat the part in brackets".
- Subskills:
  1. Push openers and pop on closers, checking that the popped item matches.
  2. Handle the two failure cases: a closer with an empty stack, and a non-empty stack at the end.
  3. Use the stack as "the things still waiting to be resolved".
  4. Process a token stream with a stack and say what each entry means.
  5. Push the unfinished outer context on an opener and restore it on a closer.
- Drills: trace (the stack after each character or token); predict (the result for input that ends with unmatched openers, and the output for doubly nested input); implement (the closer branch); trigger (separate "most recent first" statements from ones that need a queue).
- Visualisation (`sequence`): A pointer moves across the input and a vertical stack gains or loses one cell per step, with the compared pair highlighted.
- Primer: Hello Interview: [Stack Overview](https://www.hellointerview.com/learn/code/stack/overview); Hello Interview: [Valid Parentheses](https://www.hellointerview.com/learn/code/stack/valid-parentheses); Hello Interview: [Decode String](https://www.hellointerview.com/learn/code/stack/decode-string).
- Draft from vault notes: `stack-and-queue`.

| Order | # | Problem | Difficulty | Lists | Why it is here |
| --- | --- | --- | --- | --- | --- |
| 1 | 20 | [Valid Parentheses](https://leetcode.com/problems/valid-parentheses/) | Easy | NC, TI | Push openers and pop on closers. |
| 2 | 150 | [Evaluate Reverse Polish Notation](https://leetcode.com/problems/evaluate-reverse-polish-notation/) | Medium | NC, TI | The stack as the memory of a small machine. |
| 3 | 394 | [Decode String](https://leetcode.com/problems/decode-string/) | Medium | neither | Saving the outer context on an opener and restoring it on a closer. |

#### DSA-G6.1 Modules and Imports

This subconcept exists for tracing across files and has no LeetCode problem.

- Content ID: `dsa.program-structure.modules-and-imports`.
- Subtier: Gold 3.
- Triggers: "defined in another file", "imported from", "runs when imported", "shared configuration".
- Subskills:
  1. Explain that importing a module runs its top-level code once and caches the result.
  2. Distinguish `import m` from `from m import x`, and predict what each name refers to after a reassignment.
  3. Predict what runs under `if __name__ == "__main__":` when a file is imported and when it is run.
  4. Trace a call chain that crosses three files and say which module's globals each function sees.
- Drills: trace (a three-file program, give the printed output in order); predict (whether a change to a module-level list is visible to another importer); implement (move a test call under the main guard); trigger (find the file in which a name is actually bound).
- Visualisation (`frames`): Each module has its own global frame; each step runs one line, and an import pushes the imported module's top-level code.
- Primer: [Python tutorial: Modules](https://docs.python.org/3/tutorial/modules.html).
- Draft from vault notes: `python-functions-and-modules`.
- Exercises (in app):
  - Split a 60-line script into `models.py`, `storage.py` and `main.py`.
  - Predict the output of a given three-file program, then run it.
  - Fix a circular import between two given modules.

### DSA: Platinum

Certifies: Recursion, trees, and harder LeetCode easies.
Platinum keeps the Gold rule: at most three LeetCode problems per subconcept, easies first.

#### DSA-P1.1 Recursion Fundamentals

- Content ID: `dsa.recursion.recursion-fundamentals`.
- Subtier: Platinum 1.
- Triggers: "defined in terms of itself", "smaller version of the same problem", "nested to any depth", "n-th term".
- Subskills:
  1. Name the base case and the recursive case, and show that every call moves toward the base case.
  2. Give the call stack at the deepest point of a call.
  3. Trace the order in which calls return and what each one returns.
  4. Trust the recursive call to solve the smaller input and write only the combining step.
  5. State the depth of the recursion and connect it to stack space and `RecursionError`.
- Drills: trace (the stack contents at the deepest call and every return value on the way out); predict (the output of a function that prints before and after its recursive call); implement (the base case for a given recursive case); scenario (count the bought pieces in a thing whose parts have parts of their own).
- Visualisation (`frames`): Each call pushes a frame holding its argument; each step either pushes, runs a line, or pops a frame and hands its return value to the frame below.
- Primer: Hello Interview: [Depth-First Search Fundamentals (recursion and the call stack)](https://www.hellointerview.com/learn/code/depth-first-search/fundamentals).
- Draft from vault notes: `recursion`, `python-memory-model`.

| Order | # | Problem | Difficulty | Lists | Why it is here |
| --- | --- | --- | --- | --- | --- |
| 1 | 50 | [Pow(x, n)](https://leetcode.com/problems/powx-n/) | Medium | NC, TI | Recursion that halves its input, so the depth is logarithmic. |

#### DSA-P1.2 Sorting and Sort-First Problems

LeetCode has no easy problem that asks for merge sort or quicksort directly, so the in-app exercises come first.
Problem 15 sits here because sorting is the step that makes it possible, and it brings back the converging pair search from Gold.

- Content ID: `dsa.recursion.divide-and-conquer-sorting`.
- Subtier: Platinum 1.
- Triggers: "sort without the built-in", "O(n log n)", "split in half", "three numbers that sum to".
- Subskills:
  1. Describe merge sort as split, sort each half, merge, and write the merge with two pointers.
  2. Describe quicksort as partition around a pivot, then sort each side.
  3. Describe the recursion tree and read off O(n log n) from its depth and the work per level.
  4. State the quicksort worst case and the input that triggers it.
  5. Compare the two on stability and extra space.
  6. Recognise when sorting first makes a pair or triple search possible, and reuse the converging pair search inside a loop with duplicate skipping.
- Drills: trace (the sub-lists at each level of merge sort on eight elements, then the fixed index and both pointers through one outer iteration of a triple search); predict (the array after one partition step, and the output when duplicate skipping is removed); implement (the merge of two sorted lists); trigger (decide when sorting first is allowed because the original positions are not needed).
- Visualisation (`sequence` + `tree`): The array splits into a tree of sub-arrays one level per step going down, and merges back one pair per step going up.
- Primer: primer written in-app.
- Reference: Hello Interview: [3-Sum](https://www.hellointerview.com/learn/code/two-pointers/3-sum); Hello Interview: [Triangle Numbers](https://www.hellointerview.com/learn/code/two-pointers/valid-triangle-number).
- Draft from vault notes: `merge-sort`, `quicksort`, `divide-and-conquer`, `recurrence-relation`.
- Exercises (in app):
  - Write `merge(a, b)` for two sorted lists.
  - Write `merge_sort(nums)`, which returns a new sorted list.
  - Write `partition(nums, lo, hi)` around the last element and return the pivot position.
  - Write `quicksort(nums)` in place.

| Order | # | Problem | Difficulty | Lists | Why it is here |
| --- | --- | --- | --- | --- | --- |
| 1 | 912 | [Sort an Array](https://leetcode.com/problems/sort-an-array/) | Medium | neither | Merge sort written out in full. |
| 2 | 15 | [3Sum](https://leetcode.com/problems/3sum/) | Medium | NC, TI | Sorting as the step that makes the problem possible: fix one element, reuse the pair search from Gold, and skip duplicates. |

#### DSA-P2.1 Tree Traversals

- Content ID: `dsa.binary-trees.tree-traversals`.
- Subtier: Platinum 1.
- Triggers: "visit every node", "preorder", "inorder", "postorder", "build the tree from its traversals".
- Subskills:
  1. Write the three depth-first orders and say where the visit sits relative to the two recursive calls.
  2. List the visit order for a given tree in each of the three orders.
  3. Give the call stack at any point of a traversal.
  4. Rewrite a recursive traversal with an explicit stack.
  5. State O(n) time and O(h) space, and the two extremes of h.
  6. Rebuild a tree from its preorder and inorder lists by taking the root from one and splitting the other around it.
- Drills: trace (the visit order and the stack at a marked node); predict (the output when the visit line moves between the two recursive calls); implement (an iterative preorder); scenario (write a page's nested tags and the order its boxes are deleted in).
- Visualisation (`tree` + `frames`): The current node is outlined and visited nodes are filled; each step pushes or pops one call frame beside the tree.
- Primer: Hello Interview: [Depth-First Search Introduction](https://www.hellointerview.com/learn/code/depth-first-search/introduction); Hello Interview: [Depth-First Search Fundamentals](https://www.hellointerview.com/learn/code/depth-first-search/fundamentals).
- Draft from vault notes: `tree`, `tree-traversal`.
- Exercises (in app):
  - Write `preorder(root)`, `inorder(root)` and `postorder(root)` with recursion.
  - Write `inorder(root)` with an explicit stack.

| Order | # | Problem | Difficulty | Lists | Why it is here |
| --- | --- | --- | --- | --- | --- |
| 1 | 105 | [Construct Binary Tree from Preorder and Inorder Traversal](https://leetcode.com/problems/construct-binary-tree-from-preorder-and-inorder-traversal/) | Medium | NC, TI | The traversal orders put to work: the first preorder value is the root, and the inorder list splits around it. |

#### DSA-P2.2 DFS Return Values

- Content ID: `dsa.binary-trees.dfs-return-values`.
- Subtier: Platinum 2.
- Triggers: "height", "depth", "are the two trees the same", "longest path between any two nodes", "balanced".
- Subskills:
  1. Phrase the answer for a node in terms of the answers its children return.
  2. Choose the value returned for an empty subtree so that the combining step needs no special case.
  3. Trace the values returned up the tree, from the leaves to the root.
  4. Recurse on two trees at once to compare structure.
  5. Separate what a call returns to its parent from what it contributes to a best-so-far answer.
  6. Explain why recomputing height at every node is O(n^2) and the combined version is O(n).
- Drills: trace (write the returned value beside every node, and the best so far after each node finishes); predict (the result when the empty-tree value is 1 instead of 0, and when the two-branch value is returned by mistake); implement (the combining line for height, then the update of the best); trigger (decide whether the information flows up from children or down from ancestors).
- Visualisation (`tree` + `frames`): When a call returns, its value is written beside the node; each step shows a parent combining its children, and a best-so-far box updates when a node joins two branches.
- Primer: Hello Interview: [Return Values](https://www.hellointerview.com/learn/code/depth-first-search/return-values); Hello Interview: [Maximum Depth of Binary Tree](https://www.hellointerview.com/learn/code/depth-first-search/maximum-depth-of-binary-tree); Hello Interview: [Diameter of a Binary Tree](https://www.hellointerview.com/learn/code/depth-first-search/diameter-of-a-binary-tree); Hello Interview: [Calculate Tilt](https://www.hellointerview.com/learn/code/depth-first-search/calculate-tilt); Hello Interview: [Longest Univalue Path](https://www.hellointerview.com/learn/code/depth-first-search/longest-univalue-path).
- Draft from vault notes: `tree`, `recursion`.
- Exercises (in app):
  - Write `count_nodes(root)`.
  - Write `is_balanced(root)` in one pass, returning the height and the verdict together.

| Order | # | Problem | Difficulty | Lists | Why it is here |
| --- | --- | --- | --- | --- | --- |
| 1 | 104 | [Maximum Depth of Binary Tree](https://leetcode.com/problems/maximum-depth-of-binary-tree/) | Easy | NC, TI | One value returned up from each child. |
| 2 | 100 | [Same Tree](https://leetcode.com/problems/same-tree/) | Easy | NC, TI | Recursion on two trees at once. |
| 3 | 543 | [Diameter of Binary Tree](https://leetcode.com/problems/diameter-of-binary-tree/) | Easy | NC | One value returned to the parent and a different value kept as the best so far. |

#### DSA-P2.3 DFS Passing Values Down

- Content ID: `dsa.binary-trees.dfs-passing-values-down`.
- Subtier: Platinum 2.
- Triggers: "root-to-leaf path", "sum along the path", "larger than every ancestor", "depth of the node".
- Subskills:
  1. Pass the state of the path so far as an extra parameter.
  2. Identify a leaf correctly and act only there when the question is about complete paths.
  3. Use a helper function when the public signature cannot carry the extra parameter.
  4. Undo a change to a shared path list after the recursive calls return.
  5. Decide whether a problem needs values passed down, values returned up, or both.
- Drills: trace (the parameter value in every frame on one root-to-leaf path); predict (the paths collected when the shared list is appended without copying); implement (the leaf check and the two recursive calls); trigger (label statements as "down", "up" or "both").
- Visualisation (`tree` + `frames`): Each frame shows the value it received from its parent, and the current root-to-node path is highlighted on the tree.
- Primer: Hello Interview: [Passing Values Down and Helper Functions](https://www.hellointerview.com/learn/code/depth-first-search/global-variables); Hello Interview: [Path Sum](https://www.hellointerview.com/learn/code/depth-first-search/path-sum); Hello Interview: [Path Sum II](https://www.hellointerview.com/learn/code/depth-first-search/path-sum-2).
- Draft from vault notes: `tree`, `recursion`.

| Order | # | Problem | Difficulty | Lists | Why it is here |
| --- | --- | --- | --- | --- | --- |
| 1 | 112 | [Path Sum](https://leetcode.com/problems/path-sum/) | Easy | TI | A running total passed down and checked at each leaf. |
| 2 | 1448 | [Count Good Nodes in Binary Tree](https://leetcode.com/problems/count-good-nodes-in-binary-tree/) | Medium | NC | The largest value on the path so far, passed down. |

#### DSA-P2.5 Binary Search Trees

- Content ID: `dsa.binary-trees.binary-search-trees`.
- Subtier: Platinum 2.
- Triggers: "binary search tree", "values in sorted order", "k-th smallest", "within the range".
- Subskills:
  1. State the BST property for a whole subtree, not only for a parent and its children.
  2. Search by going left or right, and give the cost as O(h).
  3. Explain why an inorder traversal of a BST is sorted and use it.
  4. Skip a whole subtree when the BST property shows it cannot contain an answer.
  5. Validate a BST by passing an allowed range down.
- Drills: trace (the path taken by a search and by an insert); predict (the verdict of a validator that compares only parent and child); implement (the range check); scenario (list the scores below a given one, highest first, without reading the rest of the tree).
- Visualisation (`tree`): Each step compares the target with the current node and greys out the subtree that is ruled out, with the allowed range shown beside the node.
- Primer: Hello Interview: [Validate Binary Search Tree](https://www.hellointerview.com/learn/code/depth-first-search/validate-binary-search-tree).
- Draft from vault notes: `binary-search-tree`.

| Order | # | Problem | Difficulty | Lists | Why it is here |
| --- | --- | --- | --- | --- | --- |
| 1 | 235 | [Lowest Common Ancestor of a Binary Search Tree](https://leetcode.com/problems/lowest-common-ancestor-of-a-binary-search-tree/) | Medium | NC | Going left or right by comparing values. |
| 2 | 98 | [Validate Binary Search Tree](https://leetcode.com/problems/validate-binary-search-tree/) | Medium | NC, TI | An allowed range passed down, which mixes in the previous subconcept. |
| 3 | 230 | [Kth Smallest Element in a BST](https://leetcode.com/problems/kth-smallest-element-in-a-bst/) | Medium | NC, TI | Inorder traversal read as sorted order. |

#### DSA-P2.6 Level-Order BFS

- Content ID: `dsa.binary-trees.level-order-bfs`.
- Subtier: Platinum 2.
- Triggers: "level by level", "closest to the root", "rightmost node on each level", "minimum depth", "same depth".
- Subskills:
  1. Traverse with a queue: remove from the front, add children to the back.
  2. Process one level at a time by reading the queue length before the inner loop.
  3. Explain why the first leaf reached by BFS is the shallowest.
  4. Record the first or last node of each level.
  5. Compare with DFS on space: O(w) for the widest level against O(h).
- Drills: trace (the queue contents at the start of each level); predict (the output when the level size is re-read inside the loop); implement (the inner loop for one level); trigger (choose BFS or DFS for a described tree question).
- Visualisation (`tree` + `sequence`): The queue is drawn beside the tree; each step removes one node from the front, marks it, and adds its children to the back.
- Primer: Hello Interview: [Breadth-First Search Introduction](https://www.hellointerview.com/learn/code/breadth-first-search/introduction); Hello Interview: [Breadth-First Search Fundamentals](https://www.hellointerview.com/learn/code/breadth-first-search/fundamentals); Hello Interview: [Level Order Sum](https://www.hellointerview.com/learn/code/breadth-first-search/level-order-sum); Hello Interview: [Rightmost Node](https://www.hellointerview.com/learn/code/breadth-first-search/rightmost-node); Hello Interview: [Zigzag Level Order](https://www.hellointerview.com/learn/code/breadth-first-search/zigzag-level-order); Hello Interview: [Maximum Width of Binary Tree](https://www.hellointerview.com/learn/code/breadth-first-search/maximum-width-of-binary-tree).
- Draft from vault notes: `tree-traversal`, `breadth-first-search`.
- Exercises (in app):
  - Write `levels(root)`, which returns one list of values per level.
  - Write `min_depth(root)` with a queue, stopping at the first leaf.

| Order | # | Problem | Difficulty | Lists | Why it is here |
| --- | --- | --- | --- | --- | --- |
| 1 | 102 | [Binary Tree Level Order Traversal](https://leetcode.com/problems/binary-tree-level-order-traversal/) | Medium | NC, TI | The queue with one inner loop per level. |
| 2 | 199 | [Binary Tree Right Side View](https://leetcode.com/problems/binary-tree-right-side-view/) | Medium | NC, TI | Reading one position of each level. |

#### DSA-P3.1 Prefix Sums

- Content ID: `dsa.array-patterns.prefix-sums`.
- Subtier: Platinum 3.
- Triggers: "sum of the elements between i and j", "many range queries", "left sum equals right sum", "running total".
- Subskills:
  1. Build a prefix array with a leading zero in one pass.
  2. Answer a range sum as the difference of two prefix values and get the indices right.
  3. Explain the trade: O(n) once, then O(1) per query, for O(n) extra space.
  4. Derive the sum to the right of an index from the total and the prefix.
- Drills: trace (the prefix array for a given input); predict (the result of a range query with an off-by-one index); implement (the query function); trigger (spot statements with repeated range sums).
- Visualisation (`sequence`): The prefix array fills one cell per step under the input, and a query highlights the two prefix cells that are subtracted.
- Primer: Hello Interview: [Prefix Sum Overview](https://www.hellointerview.com/learn/code/prefix-sum/overview); Hello Interview: [Count Vowels in Substrings](https://www.hellointerview.com/learn/code/prefix-sum/count-vowels).

| Order | # | Problem | Difficulty | Lists | Why it is here |
| --- | --- | --- | --- | --- | --- |
| 1 | 303 | [Range Sum Query - Immutable](https://leetcode.com/problems/range-sum-query-immutable/) | Easy | neither | Build once, then answer each range by subtraction. |
| 2 | 238 | [Product of Array Except Self](https://leetcode.com/problems/product-of-array-except-self/) | Medium | NC, TI | A prefix pass and a suffix pass combined. |

#### DSA-P3.2 Fixed-Length Sliding Window

- Content ID: `dsa.array-patterns.fixed-length-sliding-window`.
- Subtier: Platinum 3.
- Triggers: "contiguous", "subarray of size k", "every k consecutive", "substring of length k".
- Subskills:
  1. Compute the first window, then slide by adding the entering element and removing the leaving one.
  2. Identify the entering and leaving indices without an off-by-one error.
  3. Keep window state in a number, a set or a count dictionary as the question requires.
  4. Explain why sliding is O(n) and recomputing each window is O(n k).
- Drills: trace (the window sum and bounds after each slide); predict (the number of windows for given n and k); implement (the slide step); trigger (separate fixed-length statements from variable-length ones).
- Visualisation (`sequence` + `mapping`): A bracket of width k moves one cell per step, with the leaving and entering cells highlighted and the window state updated.
- Primer: Hello Interview: [Fixed Length Sliding Window](https://www.hellointerview.com/learn/code/sliding-window/fixed-length); Hello Interview: [Maximum Sum of Subarrays of Size K](https://www.hellointerview.com/learn/code/sliding-window/maximum-sum-of-subarrays-of-size-k); Hello Interview: [Max Points You Can Obtain From Cards](https://www.hellointerview.com/learn/code/sliding-window/maximum-points-you-can-obtain-from-cards); Hello Interview: [Max Sum of Distinct Subarrays Length k](https://www.hellointerview.com/learn/code/sliding-window/maximum-sum-of-distinct-subarrays-with-length-k).

| Order | # | Problem | Difficulty | Lists | Why it is here |
| --- | --- | --- | --- | --- | --- |
| 1 | 643 | [Maximum Average Subarray I](https://leetcode.com/problems/maximum-average-subarray-i/) | Easy | neither | Slide a window of size k by adding one element and removing one. |
| 2 | 567 | [Permutation in String](https://leetcode.com/problems/permutation-in-string/) | Medium | NC | A fixed window whose state is a count table, which mixes in frequency counting. |

#### DSA-P3.3 Single-Pass Greedy

- Content ID: `dsa.array-patterns.single-pass-greedy`.
- Subtier: Platinum 3.
- Triggers: "largest", "so far", "maximum profit", "can you reach", "as many as possible".
- Subskills:
  1. Keep a running best and update it with one comparison per element.
  2. Choose the initial value of the running best so that it is correct for negative numbers and a single element.
  3. State the greedy choice in one sentence and the one piece of state it depends on.
  4. Give an argument for why the local choice never rules out the best overall answer.
  5. Produce a small counterexample for a greedy rule that does not work.
- Drills: trace (the tracked state and the best after every element); predict (the result when the best starts at 0 and every input is negative, and the output of a plausible but wrong rule); implement (the update step); trigger (decide whether a statement is safe for a single pass or needs every option explored).
- Visualisation (`sequence`): A pointer moves across the input while a variables strip shows the tracked state and the best so far, and the step where the best changes is marked.
- Primer: Hello Interview: [Greedy Algorithms Overview](https://www.hellointerview.com/learn/code/greedy/overview); Hello Interview: [Best Time to Buy and Sell Stock](https://www.hellointerview.com/learn/code/greedy/best-time-to-buy-and-sell-stock); Hello Interview: [Jump Game](https://www.hellointerview.com/learn/code/greedy/jump-game).
- Draft from vault notes: `time-complexity-and-big-o`.

| Order | # | Problem | Difficulty | Lists | Why it is here |
| --- | --- | --- | --- | --- | --- |
| 1 | 121 | [Best Time to Buy and Sell Stock](https://leetcode.com/problems/best-time-to-buy-and-sell-stock/) | Easy | NC, TI | A running minimum and a best answer in one pass. |
| 2 | 53 | [Maximum Subarray](https://leetcode.com/problems/maximum-subarray/) | Medium | NC, TI | Deciding at each element whether to extend or restart. |
| 3 | 55 | [Jump Game](https://leetcode.com/problems/jump-game/) | Medium | NC, TI | Tracking the farthest reach. |

#### DSA-P3.4 Heaps and Top K

- Content ID: `dsa.array-patterns.heap-basics`.
- Subtier: Platinum 3.
- Triggers: "k-th largest", "top k", "k most frequent", "repeatedly take the largest".
- Subskills:
  1. State the heap property and what the root holds.
  2. Use `heapq` to push, pop and heapify, and negate values to get a max-heap.
  3. Keep a heap of size k and say why a min-heap gives the k largest.
  4. Push tuples so that the heap orders by the right key, and combine a count dictionary with a heap.
  5. Give the cost of push and pop as O(log n), and compare O(n log k) with sorting.
- Drills: trace (the heap array after each push and pop); predict (the root after a sequence of operations); implement (keep the k largest while scanning); trigger (pick "top anything" statements out of a mixed list).
- Visualisation (`tree` + `sequence`): The heap is shown as a tree and as its backing array; each step is one swap during a sift up or a sift down.
- Primer: Hello Interview: [Heap Overview](https://www.hellointerview.com/learn/code/heap/overview); [Python library: heapq](https://docs.python.org/3/library/heapq.html); Hello Interview: [Kth Largest Element in an Array](https://www.hellointerview.com/learn/code/heap/kth-largest-element-in-an-array); Hello Interview: [K Closest Points to Origin](https://www.hellointerview.com/learn/code/heap/k-closest-points-to-origin); Hello Interview: [Find K Closest Elements](https://www.hellointerview.com/learn/code/heap/find-k-closest-elements).
- Draft from vault notes: `binary-heap`, `priority-queue`, `heapsort`.

| Order | # | Problem | Difficulty | Lists | Why it is here |
| --- | --- | --- | --- | --- | --- |
| 1 | 703 | [Kth Largest Element in a Stream](https://leetcode.com/problems/kth-largest-element-in-a-stream/) | Easy | NC | A min-heap held at size k. |
| 2 | 215 | [Kth Largest Element in an Array](https://leetcode.com/problems/kth-largest-element-in-an-array/) | Medium | NC, TI | The same heap on a fixed array, compared with sorting. |
| 3 | 347 | [Top K Frequent Elements](https://leetcode.com/problems/top-k-frequent-elements/) | Medium | NC | Counting first, then a heap ordered by count. |

### DSA: Diamond

Certifies: Simple LeetCode mediums.
Diamond adds the patterns whose cleanest examples are mediums.
The problems of Gold and Platinum come back here in spaced review, without their pattern label.

#### DSA-D1.2 Variable-Length Sliding Window

- Content ID: `dsa.two-pointers-and-windows.variable-length-sliding-window`.
- Subtier: Diamond 1.
- Triggers: "longest substring with", "shortest subarray with", "at most k", "contiguous" with a condition.
- Subskills:
  1. Grow the window on the right and shrink it on the left while it is invalid.
  2. State the window invariant and the state that tracks it.
  3. Update the answer at the right moment: after shrinking for "longest", while shrinking for "shortest".
  4. Explain O(n) by noting that each pointer moves forward at most n times.
  5. Recognise when negative numbers break the shrink rule.
- Drills: trace (`start`, `end`, the state and the best after each step); predict (the answer when `if` replaces `while` in the shrink); implement (the shrink loop); trigger (fixed window, variable window, or prefix sums for a "contiguous" statement).
- Visualisation (`sequence` + `mapping`): A bracket spans `start..end`; each step either extends the right edge and updates the state or moves the left edge until the window is valid.
- Primer: Hello Interview: [Variable Length Sliding Window](https://www.hellointerview.com/learn/code/sliding-window/variable-length); Hello Interview: [Longest Substring Without Repeating Characters](https://www.hellointerview.com/learn/code/sliding-window/longest-substring-without-repeating-characters); Hello Interview: [Longest Repeating Character Replacement](https://www.hellointerview.com/learn/code/sliding-window/longest-repeating-character-replacement).

| Order | # | Problem | Difficulty | Lists | Why it is here |
| --- | --- | --- | --- | --- | --- |
| 1 | 3 | [Longest Substring Without Repeating Characters](https://leetcode.com/problems/longest-substring-without-repeating-characters/) | Medium | NC, TI | Grow on the right and shrink on the left while a character repeats. |
| 2 | 209 | [Minimum Size Subarray Sum](https://leetcode.com/problems/minimum-size-subarray-sum/) | Medium | TI | The shortest form, where the answer is updated while shrinking. |
| 3 | 424 | [Longest Repeating Character Replacement](https://leetcode.com/problems/longest-repeating-character-replacement/) | Medium | NC | A window whose validity depends on a count table and a budget of k. |

#### DSA-D2.1 Interval Merging and Scheduling

- Content ID: `dsa.intervals.sort-and-merge`.
- Subtier: Diamond 1.
- Triggers: "overlapping", "meetings", "merge the ranges", "minimum number to remove".
- Subskills:
  1. Sort by start and compare each interval with the last one kept.
  2. State the overlap test for two intervals and its edge case at a shared endpoint.
  3. Merge by extending the end with `max`.
  4. Sort by end time and keep the interval that finishes first, and explain why that leaves the most room.
  5. Choose between sorting by start and sorting by end for a given question.
- Drills: trace (the kept list after each interval, for a merge and for a schedule); predict (the result when the end is overwritten without `max`); implement (the overlap test); trigger (label statements as "merge" or "schedule").
- Visualisation (`intervals`): Intervals are bars on a number line; each step takes the next bar and extends the last kept bar, starts a new one, or drops it.
- Primer: Hello Interview: [Intervals Overview](https://www.hellointerview.com/learn/code/intervals/overview); Hello Interview: [Can Attend Meetings](https://www.hellointerview.com/learn/code/intervals/can-attend-meetings); Hello Interview: [Merge Intervals](https://www.hellointerview.com/learn/code/intervals/merge-intervals); Hello Interview: [Insert Interval](https://www.hellointerview.com/learn/code/intervals/insert-interval); Hello Interview: [Non-Overlapping Intervals](https://www.hellointerview.com/learn/code/intervals/non-overlapping-intervals).

| Order | # | Problem | Difficulty | Lists | Why it is here |
| --- | --- | --- | --- | --- | --- |
| 1 | 56 | [Merge Intervals](https://leetcode.com/problems/merge-intervals/) | Medium | NC, TI | Sort by start and extend the last interval kept. |
| 2 | 435 | [Non-overlapping Intervals](https://leetcode.com/problems/non-overlapping-intervals/) | Medium | NC | Sort by end and keep the interval that finishes first. |

#### DSA-D3.2 Monotonic Stack

- Content ID: `dsa.stacks.monotonic-stack`.
- Subtier: Diamond 1.
- Triggers: "next greater element", "days until a warmer day", "previous smaller", "span".
- Subskills:
  1. Keep a stack of indices whose answer is not known yet.
  2. Pop while the new element resolves the top, and record the answer at the popped index.
  3. State the order the stack keeps, increasing or decreasing, and why.
  4. Explain O(n): each index is pushed once and popped at most once.
  5. Handle circular input by scanning twice.
- Drills: trace (the stack and the answer array after each element); predict (which indices are left on the stack at the end); implement (the pop loop); trigger (spot "next" and "previous" statements in a mixed list).
- Visualisation (`sequence`): The stack of waiting indices sits under the array; each step pops every index the new element resolves, fills its answer cell, then pushes.
- Primer: Hello Interview: [Monotonic Stack](https://www.hellointerview.com/learn/code/stack/monotonic-stack); Hello Interview: [Daily Temperatures](https://www.hellointerview.com/learn/code/stack/daily-temperatures).

| Order | # | Problem | Difficulty | Lists | Why it is here |
| --- | --- | --- | --- | --- | --- |
| 1 | 739 | [Daily Temperatures](https://leetcode.com/problems/daily-temperatures/) | Medium | NC | A stack of indices that are still waiting for a larger value. |

#### DSA-D5.1 Binary Search Beyond a Sorted Array

- Content ID: `dsa.binary-search.rotated-and-peaked-arrays`.
- Subtier: Diamond 2.
- Triggers: "rotated sorted array", "sorted but shifted", "minimum speed such that", "smallest capacity that".
- Subskills:
  1. Decide which half is sorted by comparing `mid` with one end.
  2. Decide whether the target lies inside the sorted half.
  3. Find the rotation point as a first-true boundary.
  4. Recognise that an answer lies in a numeric range and that feasibility flips exactly once across it.
  5. Write the feasibility check as a separate O(n) function, and choose the two ends of the range.
  6. Give O(n log R) for a search over a range of size R.
- Drills: trace (`lo`, `mid`, `hi` and the half judged sorted at each step, then the verdict of the check at each step of a search over answers); predict (the result when the comparison uses `<` instead of `<=`, and the result with an upper bound that is too small); implement (the half-selection branch, or the feasibility check); trigger (decide whether "not fully sorted" still allows binary search, and spot "smallest value such that" statements that never mention sorting).
- Visualisation (`sequence`): The array is shown with its two sorted runs shaded, or the candidate answers form a number line; each step names the sorted half or runs the check on `mid`, and discards one side.
- Primer: Hello Interview: [Search in Rotated Sorted Array](https://www.hellointerview.com/learn/code/binary-search/search-in-rotated-sorted-array); Hello Interview: [Apple Harvest (Koko Eating Bananas)](https://www.hellointerview.com/learn/code/binary-search/apple-harvest).

| Order | # | Problem | Difficulty | Lists | Why it is here |
| --- | --- | --- | --- | --- | --- |
| 1 | 153 | [Find Minimum in Rotated Sorted Array](https://leetcode.com/problems/find-minimum-in-rotated-sorted-array/) | Medium | NC, TI | Finding the rotation point by comparing with one end. |
| 2 | 33 | [Search in Rotated Sorted Array](https://leetcode.com/problems/search-in-rotated-sorted-array/) | Medium | NC, TI | Deciding which half is sorted, then whether the target is inside it. |
| 3 | 875 | [Koko Eating Bananas](https://leetcode.com/problems/koko-eating-bananas/) | Medium | NC | The same boundary search over a range of answers, with a feasibility check in place of a comparison. |

#### DSA-D7.1 Grid Traversal

- Content ID: `dsa.grids.grid-flood-fill`.
- Subtier: Diamond 2.
- Triggers: "connected region", "number of islands", "surrounded by", "minimum number of minutes", "spreads each step".
- Subskills:
  1. Treat each cell as a node with up to four neighbours and check bounds before visiting.
  2. Mark a cell when it is first reached so that it is not processed twice.
  3. Count components by starting a fill from every unvisited cell.
  4. Start from the border and work inward when the question is about reaching the edge.
  5. Choose breadth-first search when the question asks for the fewest steps, and put every source in the queue before starting.
  6. Give O(rows x cols) time for both traversals.
- Drills: trace (the order in which cells are visited from a start cell, then the queue and the distance grid after each level); predict (the island count when marking is delayed); implement (the neighbour loop with bounds checks); trigger (decide whether a grid statement needs depth-first search, breadth-first search or a plain scan).
- Visualisation (`grid` + `sequence`): The current cell is outlined and visited cells are filled, and for breadth-first search the queue and the distance in each cell are shown; each step processes one cell.
- Primer: Hello Interview: [Matrices](https://www.hellointerview.com/learn/code/depth-first-search/matrices); Hello Interview: [Flood Fill](https://www.hellointerview.com/learn/code/depth-first-search/flood-fill); Hello Interview: [Number of Islands](https://www.hellointerview.com/learn/code/depth-first-search/number-of-islands); Hello Interview: [Surrounded Regions](https://www.hellointerview.com/learn/code/depth-first-search/surrounded-regions); Hello Interview: [Pacific Atlantic Water Flow](https://www.hellointerview.com/learn/code/depth-first-search/pacific-atlantic-water-flow); Hello Interview: [Breadth-First Search: Graphs Overview](https://www.hellointerview.com/learn/code/breadth-first-search/graphs-overview); Hello Interview: [Rotting Oranges](https://www.hellointerview.com/learn/code/breadth-first-search/rotting-oranges); Hello Interview: [01-Matrix](https://www.hellointerview.com/learn/code/breadth-first-search/01-matrix); Hello Interview: [Minimum Knight Moves](https://www.hellointerview.com/learn/code/breadth-first-search/minimum-knight-moves).

| Order | # | Problem | Difficulty | Lists | Why it is here |
| --- | --- | --- | --- | --- | --- |
| 1 | 200 | [Number of Islands](https://leetcode.com/problems/number-of-islands/) | Medium | NC, TI | A fill from every unvisited land cell, counting the fills. |
| 2 | 130 | [Surrounded Regions](https://leetcode.com/problems/surrounded-regions/) | Medium | NC, TI | Starting from the border and working inward. |
| 3 | 994 | [Rotting Oranges](https://leetcode.com/problems/rotting-oranges/) | Medium | NC | Breadth-first search from several sources at once, counting levels as minutes. |

#### DSA-D8.1 Matrix Index Manipulation

- Content ID: `dsa.matrices.matrix-index-manipulation`.
- Subtier: Diamond 2.
- Triggers: "spiral order", "rotate the image in place", "set the whole row and column", "next state of every cell at once".
- Subskills:
  1. Walk a spiral with four boundaries that shrink after each side.
  2. Express a rotation as a transpose followed by a reversal.
  3. Use the first row and column as markers to get O(1) extra space.
  4. Encode the old and new state in one cell when all cells must update together.
- Drills: trace (the four boundaries after each side of the spiral); predict (the matrix after a transpose alone); implement (one side of the spiral loop); scenario (turn a sign of any shape by 180 degrees in place).
- Visualisation (`grid`): Each step visits or swaps one cell, with the current boundaries or the swap partner drawn on the grid.
- Primer: Hello Interview: [Spiral Matrix](https://www.hellointerview.com/learn/code/matrices/spiral-matrix); Hello Interview: [Rotate Image](https://www.hellointerview.com/learn/code/matrices/rotate-image); Hello Interview: [Set Matrix Zeroes](https://www.hellointerview.com/learn/code/matrices/set-matrix-zeroes).

| Order | # | Problem | Difficulty | Lists | Why it is here |
| --- | --- | --- | --- | --- | --- |
| 1 | 54 | [Spiral Matrix](https://leetcode.com/problems/spiral-matrix/) | Medium | NC, TI | Four boundaries that shrink after each side. |
| 2 | 48 | [Rotate Image](https://leetcode.com/problems/rotate-image/) | Medium | NC, TI | A rotation written as a transpose and a reversal. |

#### DSA-D9.1 Prefix Sum with a Hash Map

- Content ID: `dsa.prefix-sums.prefix-sum-with-a-hash-map`.
- Subtier: Diamond 3.
- Triggers: "number of subarrays that sum to k", "equal number of zeros and ones", "sum divisible by k", "contiguous" with negative numbers.
- Subskills:
  1. Restate "subarray sums to k" as "two prefix sums differ by k".
  2. Count earlier prefix sums in a dictionary and look up `prefix - k` at each step.
  3. Seed the dictionary with a zero prefix and explain what it stands for.
  4. Transform the input so that the same idea applies: map 0 to -1, or take remainders.
  5. Explain why a sliding window fails when values can be negative.
- Drills: trace (the running prefix, the lookup and the dictionary after each element); predict (the count when the seed entry is missing); implement (the lookup-then-store step); trigger (choose between a window and prefix-with-map for a "contiguous" statement).
- Visualisation (`sequence` + `mapping`): A pointer moves across the array; each step updates the running sum, looks up the needed earlier sum in the table, then records the current sum.
- Primer: Hello Interview: [Subarray Sum Equals K](https://www.hellointerview.com/learn/code/prefix-sum/subarray-sum-equals-k).

| Order | # | Problem | Difficulty | Lists | Why it is here |
| --- | --- | --- | --- | --- | --- |
| 1 | 560 | [Subarray Sum Equals K](https://leetcode.com/problems/subarray-sum-equals-k/) | Medium | neither | Counting earlier prefix sums in a dictionary. |

#### DSA-D10.1 One-Dimensional DP

- Content ID: `dsa.dynamic-programming.one-dimensional-dp`.
- Subtier: Diamond 3.
- Triggers: "number of ways to reach", "minimum cost to reach", "cannot take two adjacent", "how many ways to decode".
- Subskills:
  1. Define what `dp[i]` means in one sentence.
  2. Write the recurrence from the last decision.
  3. Set the base cases and the order of evaluation.
  4. Write the solution top-down with memoisation and bottom-up with a table.
  5. Reduce the table to a few variables when the recurrence looks back a fixed distance.
- Drills: trace (the table one cell at a time, naming the cells each one reads); predict (the result with a wrong base case); implement (the recurrence line); trigger (separate "count or optimise over choices" statements from greedy ones).
- Visualisation (`grid` + `tree`): The table fills one cell per step with arrows to the cells it reads, beside the recursion tree with repeated subproblems collapsed.
- Primer: Hello Interview: [Dynamic Programming Fundamentals](https://www.hellointerview.com/learn/code/dynamic-programming/fundamentals); Hello Interview: [Solving a Question with Dynamic Programming](https://www.hellointerview.com/learn/code/dynamic-programming/solving-a-question-with-dp); Hello Interview: [Counting Bits](https://www.hellointerview.com/learn/code/dynamic-programming/counting-bits); Hello Interview: [Decode Ways](https://www.hellointerview.com/learn/code/dynamic-programming/decode-ways).
- Draft from vault notes: `dynamic-programming`.

| Order | # | Problem | Difficulty | Lists | Why it is here |
| --- | --- | --- | --- | --- | --- |
| 1 | 70 | [Climbing Stairs](https://leetcode.com/problems/climbing-stairs/) | Easy | NC, TI | A recurrence over the last step. |
| 2 | 198 | [House Robber](https://leetcode.com/problems/house-robber/) | Medium | NC, TI | A take-or-skip decision at each position. |

### DSA: Master

Certifies: Most LeetCode mediums.
A player here should pass most interviews.
Master is the last tier of v1.
Its subconcepts are medium-level, and each has at most three LeetCode problems.

#### DSA-M1.1 Graph Traversal and Connectivity

- Content ID: `dsa.graphs.adjacency-list-traversal`.
- Subtier: Master 1.
- Triggers: "connected", "is there a path", "number of groups", "clone the graph", "minimum number of moves", "connections arrive one at a time".
- Subskills:
  1. Build an adjacency list from an edge list, for directed and undirected graphs.
  2. Traverse with a visited set and explain what breaks without it.
  3. Count connected components, and detect a cycle in an undirected graph.
  4. Treat a puzzle as a graph: define a state, generate its neighbours on the fly, and use breadth-first search for the fewest moves.
  5. Implement union-find with path compression, and choose it when edges arrive over time and only connectivity matters.
  6. Give O(V + E) for a traversal.
- Drills: trace (the visited set and the stack or queue after each node, then the parent array after each union); predict (the behaviour on a cyclic graph with no visited set, and the number of components after a list of edges); implement (build the adjacency list, or `find` with path compression); trigger (recognise a graph hidden in a statement about friends, rooms, routes or moves).
- Visualisation (`graph` + `sequence`): Nodes change from unvisited to in-progress to done; each step follows one edge, generates one new state, or redirects one parent pointer, with the stack or queue shown beside the graph.
- Primer: Hello Interview: [Depth-First Search: Graphs Overview](https://www.hellointerview.com/learn/code/depth-first-search/graphs-overview); Hello Interview: [Adjacency List](https://www.hellointerview.com/learn/code/depth-first-search/adjacency-list); Hello Interview: [Copy Graph](https://www.hellointerview.com/learn/code/depth-first-search/copy-graph); Hello Interview: [Graph Valid Tree](https://www.hellointerview.com/learn/code/depth-first-search/graph-valid-tree); Hello Interview: [Bus Routes](https://www.hellointerview.com/learn/code/breadth-first-search/bus-routes); [CP-Algorithms: Disjoint Set Union](https://cp-algorithms.com/data_structures/disjoint_set_union.html).
- Draft from vault notes: `graph`, `depth-first-search`, `breadth-first-search`, `state-space-search`.

| Order | # | Problem | Difficulty | Lists | Why it is here |
| --- | --- | --- | --- | --- | --- |
| 1 | 133 | [Clone Graph](https://leetcode.com/problems/clone-graph/) | Medium | NC, TI | A traversal with a dictionary from each old node to its copy. |
| 2 | 433 | [Minimum Genetic Mutation](https://leetcode.com/problems/minimum-genetic-mutation/) | Medium | TI | A graph whose nodes are strings and whose edges are generated on the fly. |
| 3 | 684 | [Redundant Connection](https://leetcode.com/problems/redundant-connection/) | Medium | NC | Edges arriving one at a time, where union-find finds the first edge that closes a cycle. |

#### DSA-M1.2 Topological Sort

- Content ID: `dsa.graphs.topological-sort`.
- Subtier: Master 1.
- Triggers: "prerequisites", "must come before", "order of tasks", "depends on", "is it possible to finish all".
- Subskills:
  1. Model dependencies as a directed graph and state which way the edges point.
  2. Run Kahn's algorithm with in-degrees and a queue.
  3. Detect a cycle when fewer than all nodes are output.
  4. Write the DFS version with three node states.
  5. Explain why a valid order exists only for a graph with no directed cycle.
- Drills: trace (the in-degree table and the queue after each removal); predict (the output length on a graph with a cycle); implement (the in-degree update loop); trigger (spot ordering constraints in a statement that never says "graph").
- Visualisation (`graph` + `mapping`): Each node shows its in-degree; each step removes a node with in-degree zero, appends it to the order, and decrements its neighbours.
- Primer: Hello Interview: [Topological Sort](https://www.hellointerview.com/learn/code/graphs/topological-sort); Hello Interview: [Course Schedule](https://www.hellointerview.com/learn/code/graphs/course-schedule); Hello Interview: [Course Schedule II](https://www.hellointerview.com/learn/code/graphs/course-schedule-ii).
- Draft from vault notes: `topological-sort`.

| Order | # | Problem | Difficulty | Lists | Why it is here |
| --- | --- | --- | --- | --- | --- |
| 1 | 207 | [Course Schedule](https://leetcode.com/problems/course-schedule/) | Medium | NC, TI | Detecting whether a valid order exists. |
| 2 | 210 | [Course Schedule II](https://leetcode.com/problems/course-schedule-ii/) | Medium | NC, TI | Producing the order. |

#### DSA-M1.3 Weighted Shortest Paths

- Content ID: `dsa.graphs.weighted-shortest-paths`.
- Subtier: Master 1.
- Triggers: "cheapest route", "minimum time for a signal to reach every node", "at most k stops", "minimise the largest step".
- Subskills:
  1. Choose BFS for unit weights, Dijkstra for non-negative weights, and Bellman-Ford for negative weights or a limit on edges.
  2. Run Dijkstra with a min-heap and skip stale heap entries.
  3. Explain why Dijkstra fails with a negative edge.
  4. Change what "distance" means, such as the largest edge on the path, and keep the same algorithm.
  5. Give O((V + E) log V) for heap-based Dijkstra.
- Drills: trace (the distance table and the heap after each pop); predict (the result on a graph with one negative edge); implement (the relaxation step); trigger (choose the algorithm from the weights and constraints in a statement).
- Visualisation (`graph` + `mapping`): Each node shows its best known distance; each step pops the closest unsettled node from the heap and relaxes its outgoing edges.
- Primer: [CP-Algorithms: Dijkstra Algorithm](https://cp-algorithms.com/graph/dijkstra.html); [CP-Algorithms: Bellman-Ford Algorithm](https://cp-algorithms.com/graph/bellman_ford.html).
- Draft from vault notes: `shortest-path-problem`, `dijkstra`, `bellman-ford`.

| Order | # | Problem | Difficulty | Lists | Why it is here |
| --- | --- | --- | --- | --- | --- |
| 1 | 743 | [Network Delay Time](https://leetcode.com/problems/network-delay-time/) | Medium | NC | Dijkstra with a heap. |
| 2 | 787 | [Cheapest Flights Within K Stops](https://leetcode.com/problems/cheapest-flights-within-k-stops/) | Medium | NC | A limit on the number of edges, which changes the algorithm. |

#### DSA-M2.1 Backtracking

- Content ID: `dsa.backtracking.subsets-and-combinations`.
- Subtier: Master 1.
- Triggers: "all subsets", "all arrangements", "generate every valid", "spell the word by moving through the grid".
- Subskills:
  1. Describe the solution-space tree and say what a node, an edge and a leaf stand for.
  2. Write choose, explore, un-choose around the recursive call.
  3. Use a start index so that each combination is produced once, and a used set when order matters.
  4. Backtrack on a grid by marking a cell on entry and unmarking it on exit.
  5. Prune a branch as soon as it cannot lead to a valid answer.
  6. Estimate the size of the output, and explain the exponential or factorial bound.
- Drills: trace (the current path at each node of the tree, in visiting order); predict (the results when the path is appended without copying, and when a grid cell is not unmarked); implement (the loop with choose and un-choose); trigger (separate "return all" statements from "count" or "best" ones that suit DP, and decide whether order matters).
- Visualisation (`tree` + `grid`): The solution-space tree grows one node per step, with the current path shown as a list or as marked cells on a grid; a backtrack step removes the last choice.
- Primer: Hello Interview: [Backtracking Overview](https://www.hellointerview.com/learn/code/backtracking/overview); Hello Interview: [Solution Space Trees](https://www.hellointerview.com/learn/code/backtracking/solution-space-trees); Hello Interview: [Subsets](https://www.hellointerview.com/learn/code/backtracking/subsets); Hello Interview: [Combination Sum](https://www.hellointerview.com/learn/code/backtracking/combination-sum); Hello Interview: [Generate Parentheses](https://www.hellointerview.com/learn/code/backtracking/generate-parentheses); Hello Interview: [Word Search](https://www.hellointerview.com/learn/code/backtracking/word-search).

| Order | # | Problem | Difficulty | Lists | Why it is here |
| --- | --- | --- | --- | --- | --- |
| 1 | 78 | [Subsets](https://leetcode.com/problems/subsets/) | Medium | NC | Include or exclude each element. |
| 2 | 46 | [Permutations](https://leetcode.com/problems/permutations/) | Medium | NC, TI | A used set restored on the way back, because order matters. |
| 3 | 79 | [Word Search](https://leetcode.com/problems/word-search/) | Medium | NC, TI | Backtracking on a grid with cells marked and unmarked. |

#### DSA-M3.1 Decision DP on a Sequence

- Content ID: `dsa.dynamic-programming.decision-dp-on-a-sequence`.
- Subtier: Master 2.
- Triggers: "fewest coins", "can the string be segmented", "longest increasing subsequence", "cooldown".
- Subskills:
  1. Define the state as "the best answer for the prefix ending at i" or "for amount a".
  2. Loop over the last choice inside the recurrence.
  3. Initialise unreachable states so that they never win.
  4. Tell a subsequence, which may skip elements, from a subarray, which may not.
  5. Keep one value per state when the allowed choice depends on the previous choice.
  6. Give the complexity as the number of states times the number of choices.
- Drills: trace (the table with the choice that produced each cell); predict (the answer when unreachable states start at 0); implement (the inner loop over choices); trigger (decide between greedy and DP by looking for a counterexample).
- Visualisation (`grid`): The table fills one cell per step, with arrows to every earlier cell that was tried and the winning one highlighted.
- Primer: Hello Interview: [Longest Increasing Subsequence](https://www.hellointerview.com/learn/code/dynamic-programming/longest-increasing-subsequence); Hello Interview: [Word Break](https://www.hellointerview.com/learn/code/dynamic-programming/word-break).
- Draft from vault notes: `dynamic-programming`.

| Order | # | Problem | Difficulty | Lists | Why it is here |
| --- | --- | --- | --- | --- | --- |
| 1 | 322 | [Coin Change](https://leetcode.com/problems/coin-change/) | Medium | NC, TI | A minimum over every last coin. |
| 2 | 300 | [Longest Increasing Subsequence](https://leetcode.com/problems/longest-increasing-subsequence/) | Medium | NC, TI | A best answer ending at each position. |
| 3 | 139 | [Word Break](https://leetcode.com/problems/word-break/) | Medium | NC, TI | A yes or no table over prefixes with a dictionary lookup. |

#### DSA-M3.2 Two-Dimensional DP

- Content ID: `dsa.dynamic-programming.grid-dp`.
- Subtier: Master 2.
- Triggers: "number of paths from the top-left", "only move right or down", "longest common subsequence", "minimum edits to turn one string into another".
- Subskills:
  1. Define `dp[r][c]` over a grid, or `dp[i][j]` over a prefix of each of two sequences.
  2. Name the neighbouring cells that a cell depends on.
  3. Set the first row and the first column as base cases.
  4. Write the two cases for two sequences: the last characters match, or they do not.
  5. Fill the table in an order that guarantees the dependencies are ready, and reduce it to one row.
  6. Tell grid DP, where moves are restricted, from grid search, where they are not.
- Drills: trace (the table row by row, for a grid and for two short strings); predict (the value of a cell from its neighbours); implement (the recurrence for one cell, with the match and mismatch branches); trigger (decide between breadth-first search and DP for a grid statement, and recognise two-sequence statements about diffs or similarity).
- Visualisation (`grid`): A table is laid over the grid, or has one string on each axis; it fills one cell per step, with arrows from the neighbours it reads.
- Primer: Hello Interview: [Unique Paths](https://www.hellointerview.com/learn/code/dynamic-programming/unique-paths); Hello Interview: [Maximal Square](https://www.hellointerview.com/learn/code/dynamic-programming/maximal-square).
- Draft from vault notes: `dynamic-programming`, `longest-common-subsequence`.

| Order | # | Problem | Difficulty | Lists | Why it is here |
| --- | --- | --- | --- | --- | --- |
| 1 | 62 | [Unique Paths](https://leetcode.com/problems/unique-paths/) | Medium | NC | A cell that depends on the cell above and the cell to the left. |
| 2 | 1143 | [Longest Common Subsequence](https://leetcode.com/problems/longest-common-subsequence/) | Medium | NC | The match and mismatch cases over two prefixes. |
| 3 | 72 | [Edit Distance](https://leetcode.com/problems/edit-distance/) | Medium | NC, TI | Three operations as three neighbouring cells. |

#### DSA-M3.4 Knapsack DP

- Content ID: `dsa.dynamic-programming.knapsack-dp`.
- Subtier: Master 2.
- Triggers: "subset that sums to", "split into two equal halves", "number of ways to make the amount", "limited capacity".
- Subskills:
  1. Define the state as items considered and capacity used.
  2. Write the take-or-skip recurrence.
  3. Tell 0/1 knapsack, where each item is used once, from unbounded knapsack, and set the loop direction to match.
  4. Tell counting combinations from counting ordered sequences by the order of the two loops.
  5. Explain why the running time depends on the numeric capacity.
- Drills: trace (the one-dimensional table after each item); predict (the answer when the capacity loop runs upward in the 0/1 case); implement (the inner loop); trigger (turn "partition" and "assign signs" statements into a subset-sum target).
- Visualisation (`grid`): One row per item and one column per capacity; each step fills a cell from the cell above it and the cell reached by taking the item.
- Primer: [CP-Algorithms: Knapsack Problem](https://cp-algorithms.com/dynamic_programming/knapsack.html).
- Draft from vault notes: `knapsack-problem`, `dynamic-programming`.

| Order | # | Problem | Difficulty | Lists | Why it is here |
| --- | --- | --- | --- | --- | --- |
| 1 | 416 | [Partition Equal Subset Sum](https://leetcode.com/problems/partition-equal-subset-sum/) | Medium | NC | Take or skip each item toward a target sum. |
| 2 | 518 | [Coin Change II](https://leetcode.com/problems/coin-change-ii/) | Medium | NC | Unbounded items, where the loop order decides what is counted. |

#### DSA-M4.1 Reach and Partition Greedy

- Content ID: `dsa.greedy.reach-and-partition-greedy`.
- Subtier: Master 3.
- Triggers: "minimum number of jumps", "complete the circuit", "as many parts as possible", "cover the whole range".
- Subskills:
  1. Track the farthest reach and commit when the current range is used up.
  2. Reset the starting candidate when a running total drops below zero, and justify the reset.
  3. Precompute last positions to decide where a part can end.
  4. Give an exchange argument or a "stays ahead" argument for the rule.
  5. Fall back to DP when no safe greedy rule is found.
- Drills: trace (the current end, the farthest reach and the count after each index); predict (the result of a rule that always takes the longest single jump); implement (the commit step); trigger (decide between greedy and DP for a reach or cover statement).
- Visualisation (`sequence`): The current range and the farthest reach are drawn as brackets over the array, and the step where a jump is committed is marked.
- Primer: Hello Interview: [Gas Station](https://www.hellointerview.com/learn/code/greedy/gas-station).

| Order | # | Problem | Difficulty | Lists | Why it is here |
| --- | --- | --- | --- | --- | --- |
| 1 | 45 | [Jump Game II](https://leetcode.com/problems/jump-game-ii/) | Medium | NC, TI | Committing a jump when the current range is used up. |
| 2 | 134 | [Gas Station](https://leetcode.com/problems/gas-station/) | Medium | NC, TI | Resetting the start when the running total goes negative. |

#### DSA-M5.1 Prefix Trees

- Content ID: `dsa.tries.prefix-trees`.
- Subtier: Master 3.
- Triggers: "starts with", "common prefix", "autocomplete", "dictionary of words", "wildcard character".
- Subskills:
  1. Build a trie node with a child map and an end-of-word flag.
  2. Insert, search for a word, and search for a prefix, and say how the last two differ.
  3. Give O(L) per operation, independent of the number of words.
  4. Search with a wildcard by branching into every child.
  5. Compare with a hash set of words and say what the set cannot answer.
- Drills: trace (the nodes created by inserting three words); predict (the results of `search` and `starts_with` for a prefix that is not a stored word); implement (`insert`); trigger (pick out statements with many prefix queries).
- Visualisation (`tree`): The trie grows one node per step during an insert, and a lookup highlights the path it follows, with end-of-word nodes marked.
- Primer: Hello Interview: [Trie Overview](https://www.hellointerview.com/learn/code/trie/overview); Hello Interview: [Implement Trie Methods](https://www.hellointerview.com/learn/code/trie/implement-trie); Hello Interview: [Prefix Matching](https://www.hellointerview.com/learn/code/trie/prefix-matching).

| Order | # | Problem | Difficulty | Lists | Why it is here |
| --- | --- | --- | --- | --- | --- |
| 1 | 208 | [Implement Trie (Prefix Tree)](https://leetcode.com/problems/implement-trie-prefix-tree/) | Medium | NC, TI | Insert, search and prefix search. |
| 2 | 211 | [Design Add and Search Words Data Structure](https://leetcode.com/problems/design-add-and-search-words-data-structure/) | Medium | NC, TI | A wildcard that branches into every child. |

#### DSA-M7.1 Heap Scheduling and K-Way Merge

- Content ID: `dsa.heaps.heap-scheduling-and-k-way-merge`.
- Subtier: Master 3.
- Triggers: "always process the smallest available", "merge k sorted", "no two adjacent equal", "earliest available".
- Subskills:
  1. Seed a heap with the head of each sorted source and push the successor after each pop.
  2. Simulate a scheduler: push what has become available, then pop the best.
  3. Order heap entries by a tuple with a tie-breaker.
  4. Hold one item back for a step when a cooldown applies.
  5. Give O(n log k) for a k-way merge.
- Drills: trace (the heap after each pop and push); predict (the processing order when the tie-breaker is missing); implement (the pop-then-push-successor step); trigger (spot "repeatedly take the best available" statements).
- Visualisation (`tree` + `sequence`): The sources are drawn as rows with a pointer in each; each step pops the heap root and pushes the next item from the same row.
- Primer: Hello Interview: [Merge K Sorted Lists](https://www.hellointerview.com/learn/code/heap/merge-k-sorted-lists).
- Draft from vault notes: `priority-queue`.

| Order | # | Problem | Difficulty | Lists | Why it is here |
| --- | --- | --- | --- | --- | --- |
| 1 | 621 | [Task Scheduler](https://leetcode.com/problems/task-scheduler/) | Medium | NC | Always taking the most frequent available task, with a cooldown. |
| 2 | 373 | [Find K Pairs with Smallest Sums](https://leetcode.com/problems/find-k-pairs-with-smallest-sums/) | Medium | TI | A heap seeded with heads and fed with successors. |

#### DSA-M8.1 Composite Data Structure Design

- Content ID: `dsa.design.composite-data-structure-design`.
- Subtier: Master 3.
- Triggers: "design a class that supports", "each operation in O(1)", "least recently used", "get a random element".
- Subskills:
  1. List the required operations and the target cost of each before choosing structures.
  2. Combine two structures so that each covers the other's slow operation.
  3. Keep the structures consistent in every method.
  4. Implement a doubly linked list with sentinel nodes, or justify using `OrderedDict`.
  5. Defend the cost of every operation.
- Drills: trace (both internal structures after each call in a sequence); predict (the item evicted after a given access pattern); implement (one method that must update both structures); scenario (write a till that scans items, takes back the last scan and counts each item).
- Visualisation (`linked-list` + `mapping`): The dictionary and the linked list are shown side by side; each step is one update to one of them, so a missed update is visible.
- Primer: primer written in-app.
- Reference: [Python library: collections](https://docs.python.org/3/library/collections.html).
- Draft from vault notes: `hash-table`, `linked-list`.

| Order | # | Problem | Difficulty | Lists | Why it is here |
| --- | --- | --- | --- | --- | --- |
| 1 | 155 | [Min Stack](https://leetcode.com/problems/min-stack/) | Medium | NC, TI | A second stack that makes one query constant time. |
| 2 | 146 | [LRU Cache](https://leetcode.com/problems/lru-cache/) | Medium | NC, TI | A dictionary and a linked list kept in step. |

### DSA: Challenger (post-v1)

Certifies: LeetCode hards, and any easy or medium at speed.
Challenger is post-v1 and has levels 1 to 3.
Level 1 pushes a single pattern to its limit, level 2 combines two patterns, and level 3 covers hard dynamic programming, hard design and speed.
Its subconcepts were not re-partitioned, and some of their primers are gated.

#### DSA-C1.1 Hard Windows and Two Pointers

Challenger level: 1.

- Content ID: `dsa.one-pattern-at-its-limit.hard-windows-and-two-pointers`.
- Triggers: "minimum window containing all of", "maximum of every window", "water trapped between", "exactly k distinct".
- Subskills:
  1. Track "have and need" counts so that window validity is an O(1) test.
  2. Keep a monotonic deque of candidates for a window maximum.
  3. Turn "exactly k" into "at most k" minus "at most k - 1".
  4. Explain trapped water with left and right running maxima, and then with two pointers.
- Drills: trace (the deque or the counts at each step); predict (the result when the deque stores values instead of indices); implement (the deque maintenance); trigger (name the two ideas a hard window statement combines).
- Visualisation (`sequence` + `mapping`): The window bracket moves as before, with a deque or a have-and-need table updated on every step.
- Primer: Hello Interview: [Trapping Rain Water](https://www.hellointerview.com/learn/code/two-pointers/trapping-rain-water).

| Order | # | Problem | Difficulty | Lists | Why it is here |
| --- | --- | --- | --- | --- | --- |
| 1 | 42 | [Trapping Rain Water](https://leetcode.com/problems/trapping-rain-water/) | Hard | NC, TI | Water above each bar, from the tallest bar on each side. |
| 2 | 76 | [Minimum Window Substring](https://leetcode.com/problems/minimum-window-substring/) | Hard | NC, TI | Have and need counts for a window that must contain a multiset. |
| 3 | 239 | [Sliding Window Maximum](https://leetcode.com/problems/sliding-window-maximum/) | Hard | NC | A deque that keeps candidates in decreasing order. |

#### DSA-C1.2 Hard Stacks

Challenger level: 1.

- Content ID: `dsa.one-pattern-at-its-limit.hard-stacks`.
- Triggers: "largest rectangle", "longest valid", "evaluate with brackets and signs", "maximal rectangle of ones".
- Subskills:
  1. Compute the width of a popped bar from the new top of the stack.
  2. Use sentinel values to flush the stack at the end.
  3. Reduce a matrix problem to one histogram per row.
  4. Store indices to measure lengths.
  5. Save the sign and the partial result when an expression opens a bracket.
- Drills: trace (the stack and the best area after each bar); predict (the width computed for a given pop); implement (the pop-and-measure step); trigger (recognise a histogram hidden in a matrix statement).
- Visualisation (`sequence`): Bars are drawn to scale above the stack of indices; each pop shades the rectangle that is being measured.
- Primer: Hello Interview: [Largest Rectangle in Histogram](https://www.hellointerview.com/learn/code/stack/largest-rectangle-in-histogram); Hello Interview: [Longest Valid Parentheses](https://www.hellointerview.com/learn/code/stack/longest-valid-parentheses).

| Order | # | Problem | Difficulty | Lists | Why it is here |
| --- | --- | --- | --- | --- | --- |
| 1 | 84 | [Largest Rectangle in Histogram](https://leetcode.com/problems/largest-rectangle-in-histogram/) | Hard | NC | Measuring width at the moment a bar is popped. |

#### DSA-C1.3 Hard Heaps and Lists

Challenger level: 1.

- Content ID: `dsa.one-pattern-at-its-limit.hard-heaps-and-lists`.
- Triggers: "merge k sorted lists", "median of a stream", "reverse in groups of k", "smallest range covering one from each list".
- Subskills:
  1. Keep two heaps balanced so that the median is at their roots.
  2. Remove stale heap entries lazily.
  3. Reverse fixed-size groups of a list and reconnect each group to its neighbours.
  4. Track the current maximum beside a min-heap that holds one item per list.
- Drills: trace (both heaps after each insertion); predict (the median after a given sequence); implement (the rebalance step); trigger (spot statements that need a running order statistic).
- Visualisation (`tree` + `linked-list`): Two heaps are drawn facing each other with their sizes; each step is one push, one pop, or one move between them.
- Primer: Hello Interview: [Merge K Sorted Lists](https://www.hellointerview.com/learn/code/heap/merge-k-sorted-lists); Hello Interview: [Find Median from Data Stream](https://www.hellointerview.com/learn/code/heap/find-median-from-data-stream) (gated); Hello Interview: [Employee Free Time](https://www.hellointerview.com/learn/code/intervals/employee-free-time).

| Order | # | Problem | Difficulty | Lists | Why it is here |
| --- | --- | --- | --- | --- | --- |
| 1 | 23 | [Merge k Sorted Lists](https://leetcode.com/problems/merge-k-sorted-lists/) | Hard | NC, TI | A heap holding one node from each list. |
| 2 | 295 | [Find Median from Data Stream](https://leetcode.com/problems/find-median-from-data-stream/) | Hard | NC, TI | Two heaps kept in balance. |
| 3 | 25 | [Reverse Nodes in k-Group](https://leetcode.com/problems/reverse-nodes-in-k-group/) | Hard | NC, TI | Reversal applied group by group, reconnecting each group. |

#### DSA-C2.1 Hard Binary Search

Challenger level: 2.

- Content ID: `dsa.two-patterns-combined.hard-binary-search`.
- Triggers: "median of two sorted arrays", "split into m parts minimising the largest", "k-th smallest pair distance", "limited number of queries".
- Subskills:
  1. Binary search a partition position instead of a value.
  2. Pair binary search on the answer with a greedy or a two-pointer check.
  3. Count the items at or below a candidate value without listing them.
  4. Prove that the feasibility test is monotonic.
- Drills: trace (the partition and the four boundary values at each step); predict (the verdict of the check for a given candidate); implement (the counting function); trigger (find the monotonic question inside a hard statement).
- Visualisation (`sequence`): Two arrays are shown with a movable cut in each, or a number line of candidate answers with the count below the candidate.
- Primer: Hello Interview: [Split Array Largest Sum](https://www.hellointerview.com/learn/code/binary-search/split-array-largest-sum) (gated).

| Order | # | Problem | Difficulty | Lists | Why it is here |
| --- | --- | --- | --- | --- | --- |
| 1 | 4 | [Median of Two Sorted Arrays](https://leetcode.com/problems/median-of-two-sorted-arrays/) | Hard | NC, TI | Binary search on a partition position instead of a value. |

#### DSA-C2.2 Hard Graph Search

Challenger level: 2.

- Content ID: `dsa.two-patterns-combined.hard-graph-search`.
- Triggers: "shortest transformation sequence", "fewest buses", "longest increasing path", "shortest path with at most k removals".
- Subskills:
  1. Pick the right node type, such as routes instead of stops or word patterns instead of words.
  2. Add extra dimensions to the state, such as the number of removals left.
  3. Memoise a DFS over a graph with no directed cycle.
  4. Use Dijkstra or binary search with BFS for "minimise the maximum along the path".
  5. Derive graph edges from a rule instead of from a given edge list.
- Drills: trace (the first two BFS levels under the chosen node type); predict (the number of states); implement (the edge-building step); trigger (state what the nodes and edges are for a given hard statement).
- Visualisation (`graph` + `grid`): The graph is drawn with the chosen node type; each step expands one node, and an extended state is shown as a label on the node.
- Primer: Hello Interview: [Bus Routes](https://www.hellointerview.com/learn/code/breadth-first-search/bus-routes).

| Order | # | Problem | Difficulty | Lists | Why it is here |
| --- | --- | --- | --- | --- | --- |
| 1 | 127 | [Word Ladder](https://leetcode.com/problems/word-ladder/) | Hard | NC, TI | Breadth-first search over words, with edges found through patterns. |
| 2 | 329 | [Longest Increasing Path in a Matrix](https://leetcode.com/problems/longest-increasing-path-in-a-matrix/) | Hard | NC | Depth-first search with memoisation on a grid. |

#### DSA-C2.3 Hard Backtracking and Tries

Challenger level: 2.

- Content ID: `dsa.two-patterns-combined.hard-backtracking-and-tries`.
- Triggers: "place n queens", "solve the puzzle", "find all words on the board", "remove the minimum number to make valid".
- Subskills:
  1. Record constraints in sets so that each check is O(1): columns and both diagonals.
  2. Walk a trie in step with a grid search to cut dead prefixes.
  3. Choose the next cell to fill so that the branching factor stays small.
  4. Remove duplicate search states.
  5. Bound the search and explain what the pruning saves.
- Drills: trace (the constraint sets after each placement); predict (the number of solutions for a small board); implement (the constraint check and its undo); trigger (identify the constraint sets a statement needs).
- Visualisation (`grid` + `tree`): The board shows the placed items and the cells they attack, beside the search tree; each step places or removes one item.
- Primer: Hello Interview: [N-Queens](https://www.hellointerview.com/learn/code/backtracking/n-queens) (gated).

| Order | # | Problem | Difficulty | Lists | Why it is here |
| --- | --- | --- | --- | --- | --- |
| 1 | 51 | [N-Queens](https://leetcode.com/problems/n-queens/) | Hard | NC | Constraint sets for columns and both diagonals. |
| 2 | 212 | [Word Search II](https://leetcode.com/problems/word-search-ii/) | Hard | NC, TI | A trie walked in step with a grid search. |

#### DSA-C2.4 Hard Trees

Challenger level: 2.

- Content ID: `dsa.two-patterns-combined.hard-trees`.
- Triggers: "maximum path sum between any two nodes", "serialise and deserialise", "minimum number of cameras", "largest BST inside a tree".
- Subskills:
  1. Return a tuple of facts from each subtree.
  2. Drop a negative branch before combining.
  3. Design a serial format that records empty children.
  4. Give each node one of a few states and decide greedily from the leaves upward.
- Drills: trace (the tuple returned by every node); predict (the answer when negative branches are kept); implement (the combining step); trigger (list the facts a parent needs from each child).
- Visualisation (`tree` + `frames`): Each finished node shows the tuple it returned, and the global best updates when a node joins both branches.
- Primer: Hello Interview: [Diameter of a Binary Tree (the medium-level form of the same idea)](https://www.hellointerview.com/learn/code/depth-first-search/diameter-of-a-binary-tree).

| Order | # | Problem | Difficulty | Lists | Why it is here |
| --- | --- | --- | --- | --- | --- |
| 1 | 124 | [Binary Tree Maximum Path Sum](https://leetcode.com/problems/binary-tree-maximum-path-sum/) | Hard | NC, TI | A branch value returned and a through-path value kept. |
| 2 | 297 | [Serialize and Deserialize Binary Tree](https://leetcode.com/problems/serialize-and-deserialize-binary-tree/) | Hard | NC | A serial format that records empty children. |

#### DSA-C3.1 Hard Dynamic Programming

Challenger level: 3.

- Content ID: `dsa.hard-dp-hard-design-and-speed.hard-dynamic-programming`.
- Triggers: "maximum profit from non-overlapping jobs", "matches the pattern", "at most k transactions", "burst in the best order".
- Subskills:
  1. Combine sorting and binary search with DP to find the previous compatible item.
  2. Define interval DP over `i..j` by choosing the last action in the interval.
  3. Add a dimension for a resource that is used up.
  4. Handle wildcard patterns with a two-string table.
  5. Speed up a transition by tracking the best and second-best values of the previous row.
- Drills: trace (the table together with the lookups it makes); predict (the value of one cell from its dependencies); implement (the transition); trigger (state the state and the last decision for a hard statement).
- Visualisation (`grid` + `intervals`): The table fills one cell per step, and for job scheduling the jobs are drawn as bars with the previous compatible job highlighted.
- Primer: Hello Interview: [Maximum Profit in Job Scheduling](https://www.hellointerview.com/learn/code/dynamic-programming/maximum-profit-in-job-scheduling); Hello Interview: [Paint House II](https://www.hellointerview.com/learn/code/dynamic-programming/paint-house-ii) (gated); Hello Interview: [Minimum Window Subsequence](https://www.hellointerview.com/learn/code/dynamic-programming/minimum-window-subsequence) (gated).

| Order | # | Problem | Difficulty | Lists | Why it is here |
| --- | --- | --- | --- | --- | --- |
| 1 | 10 | [Regular Expression Matching](https://leetcode.com/problems/regular-expression-matching/) | Hard | NC | A two-string table with a wildcard that matches zero or more. |
| 2 | 312 | [Burst Balloons](https://leetcode.com/problems/burst-balloons/) | Hard | NC | Interval DP that chooses the last action. |

#### DSA-C3.2 Hard Design

Challenger level: 3.

- Content ID: `dsa.hard-dp-hard-design-and-speed.hard-design`.
- Triggers: "least frequently used", "all operations in O(1)", "pop the most frequent", "ordered, with fast insert and search".
- Subskills:
  1. Group items by frequency and keep each group in recency order.
  2. Track the minimum frequency without scanning.
  3. Keep three or more structures consistent in every method.
  4. Defend the cost of every operation, including eviction.
- Drills: trace (every structure after each call); predict (the key that is evicted); implement (the frequency bump); trigger (list the structures a set of required operations calls for).
- Visualisation (`linked-list` + `mapping`): Frequency buckets are drawn as rows of linked nodes beside the key table; each step moves one node between buckets.
- Primer: primer written in-app.

| Order | # | Problem | Difficulty | Lists | Why it is here |
| --- | --- | --- | --- | --- | --- |
| 1 | 460 | [LFU Cache](https://leetcode.com/problems/lfu-cache/) | Hard | neither | Frequency buckets, each kept in recency order. |

#### DSA-C3.3 Speed Rounds

Challenger level: 3.

This subconcept adds no new problems.
It draws unlabelled problems from every easy and medium problem above, with a target of 10 minutes for an easy and 20 minutes for a medium.

- Content ID: `dsa.hard-dp-hard-design-and-speed.speed-rounds`.
- Triggers: every trigger from Bronze to Master, heard without a label.
- Subskills:
  1. State the trigger and the chosen structure within 60 seconds of reading.
  2. Write a correct solution inside the time target.
  3. Test by hand on one normal case and one edge case before submitting.
  4. Give the time and space complexity without being asked.
- Drills: trace (a full solution read at speed, find the one bug); predict (the output for the edge case most likely to fail); implement (a complete easy in 10 minutes); trigger (ten unlabelled statements in five minutes).
- Visualisation (`sequence`): No new visualisation; after a round, the player may replay the visualisation of the subconcept the problem came from.
- Primer: primer written in-app.

## System design track: subconcept outlines

### How the track follows System Design in a Hurry

Hello Interview's course runs in this order: delivery framework, core concepts, key technologies, patterns, question breakdowns, with advanced topics and case studies after them.
The track keeps that order from Diamond upward and places two tiers of fundamentals in front of it, because `PLAN.md` starts system design at Gold with REST APIs and threads against processes.

| Hello Interview part | Pages | prepair tier |
| --- | --- | --- |
| Introduction and how to prepare | [Introduction](https://www.hellointerview.com/learn/system-design/in-a-hurry/introduction), [How to Prepare](https://www.hellointerview.com/learn/system-design/in-a-hurry/how-to-prepare) | Diamond, SD-D1.1 |
| Delivery framework | [Delivery Framework](https://www.hellointerview.com/learn/system-design/in-a-hurry/delivery) | Diamond, SD-D1.1 |
| Core concepts: networking, API design, data modelling | [Networking Essentials](https://www.hellointerview.com/learn/system-design/core-concepts/networking-essentials), [API Design](https://www.hellointerview.com/learn/system-design/core-concepts/api-design), [Data Modeling](https://www.hellointerview.com/learn/system-design/core-concepts/data-modeling) | Gold and Platinum |
| Core concepts overview | [Core Concepts](https://www.hellointerview.com/learn/system-design/in-a-hurry/core-concepts) | Diamond, SD-D2 |
| Core concepts: indexing | [Database Indexing](https://www.hellointerview.com/learn/system-design/core-concepts/db-indexing) (gated) | Platinum, SD-P4.1 |
| Core concepts: caching, sharding, consistent hashing, CAP, numbers | [Caching](https://www.hellointerview.com/learn/system-design/core-concepts/caching), [Sharding](https://www.hellointerview.com/learn/system-design/core-concepts/sharding), [Consistent Hashing](https://www.hellointerview.com/learn/system-design/core-concepts/consistent-hashing), [CAP Theorem](https://www.hellointerview.com/learn/system-design/core-concepts/cap-theorem), [Numbers to Know](https://www.hellointerview.com/learn/system-design/core-concepts/numbers-to-know) (gated) | Diamond, SD-D1.1 and SD-D2 |
| Key technologies overview | [Key Technologies](https://www.hellointerview.com/learn/system-design/in-a-hurry/key-technologies) | Diamond, SD-D3 |
| Key technology deep dives | Redis, Elasticsearch, Kafka, Temporal, API Gateway, Cassandra, DynamoDB, PostgreSQL, Flink, ZooKeeper | Master, SD-M5.3 and SD-M6.1, for the free ones, with Flink and ZooKeeper left to Challenger |
| Patterns | [Common Patterns](https://www.hellointerview.com/learn/system-design/in-a-hurry/patterns) and the seven pattern pages | Master, SD-M1.1 to SD-M4.2, using the free overview only |
| Question breakdowns marked Easy | Bitly, Dropbox, Local Delivery Service, Yelp | Diamond, SD-D4.4, without the gated Yelp page |
| Question breakdowns marked Medium | 16 questions, 8 of them free | Master, where each free one is a design question of the subconcept it leans on most |
| Question breakdowns marked Hard | 12 questions | Challenger |
| Advanced topics | Proximity Search, Vector Databases, Time Series Databases, Data Structures for Big Data, Change Data Capture | Master for Proximity Search, Challenger for the rest |
| In the Wild | 6 case studies | Challenger, SD-C1.3, SD-C3.1 and SD-C3.2 |

The difficulty labels come from the [Question Breakdowns index](https://www.hellointerview.com/learn/system-design/in-a-hurry/problem-breakdowns), which listed 32 breakdowns on 2026-12-12.
A gated page in this table is listed to show the course's shape, and it is not the primer of any v1 subconcept.
The seven pattern pages are gated, and the free overview gives each pattern only a short summary, so four Master subconcepts carry the "primer written in-app" marker with the overview as a reference.
The eight gated Medium breakdowns are replaced by structured-response prompts written for prepair.
Processes, threads, concurrency and deadlock are not covered by Hello Interview, so SD-G3 and SD-P1 use Operating Systems: Three Easy Pieces, the Python documentation and the vault's operating systems notes.

### What plays the role of LeetCode

In system design, step 5 of the loop is a question set that the AI grades.
There is no diagram canvas, so every answer is chosen or typed.

- Multiple-choice recall questions.
  Each question has one correct option and three distractors, and each is tied to one subskill.
  A subconcept has at least two questions per subskill.
  The distractors are built on common wrong ideas, and each v1 outline names the ideas to use.
  The player answers closed-book, and the app marks the choice.
- Structured-response questions.
  Each one is a prompt with labelled fields, such as "resources", "endpoints", "status codes" and "reason".
  The player types into the fields.
  The judge grades each field against the subconcept's rubric and returns a level for each subskill the question touches.
  Each outline lists the prompts.
  They play the role that a subconcept's first LeetCode problems play in DSA.
- Design questions.
  These are full interview questions that link to a free Hello Interview breakdown.
  The player answers under a timer, as a structured response with fixed fields: requirements, core entities, API, components and the calls between them, data flow as numbered steps, and deep dives.
  The link opens only after the answer is submitted, and the examiner then asks for a defence.
  They play the role of the last problem of a DSA subconcept, the one that mixes the trigger with earlier material.
  In v1 they appear in SD-G2.1, for the API step only, in SD-D4.4, and in six of the seven Master subconcepts.
- Before a design question opens, the player writes the patterns and building blocks they expect to need.
  This is the system design form of stating the trigger.
- The `system`, `lanes` and `keyspace` views are displays.
  A question may show one, and the player answers about it by choice or in text.
- The Challenger outlines, which are post-v1, list structured-response prompts and design questions only.
  Their multiple-choice lines are written when Challenger is authored.
  Some of their design questions link to gated breakdowns, which stays as it is until then.

### System design: Gold

Certifies: REST APIs, and threads versus processes.
Gold has no full designs.
It covers the fundamentals that every later design assumes: how a request travels, how an API is shaped, what a process and a thread are, and what a relational database guarantees.

#### SD-G1.1 Request Lifecycle and Transport

- Content ID: `system-design.networking-fundamentals.request-lifecycle`.
- Subtier: Gold 1.
- Triggers: "what happens when a user opens the page", "resolve the hostname", "must arrive, and in order", "can tolerate loss".
- Subskills:
  1. List the steps of one request in order: DNS lookup, TCP connection, TLS handshake, HTTP request, HTTP response.
  2. Say what the application, transport and network layers each add.
  3. Count the round trips before the first byte of the response and say which ones a second request avoids.
  4. State what TCP guarantees and what those guarantees cost.
  5. State what UDP offers, and choose a transport from a requirement.
- Drills: trace (put eight shuffled steps of a page load in order, then follow one lost and retransmitted segment); predict (the symptom when DNS fails against when the server is down, and what a receiver sees under each transport when a packet is lost); implement (pick the transport for six workloads); trigger (assign a described symptom to a layer).
- Visualisation (`lanes`): Client, DNS resolver and server each have a lane; each step sends, drops, acknowledges or retransmits one message and labels the layer that produced it.
- Primer: Hello Interview: [Networking Essentials for System Design Interviews](https://www.hellointerview.com/learn/system-design/core-concepts/networking-essentials).
- Draft from vault notes: `internet-protocol-stack`, `dns`, `socket`, `computer-network`, `tcp-vs-udp`.
- Multiple-choice recall: distractors are built on the ideas that DNS is consulted on every request; that the TLS handshake comes before the TCP connection; that UDP is TCP with the slow parts removed; that TCP guarantees when data arrives and not only that it arrives.
- Structured-response questions:
  - List every network round trip in loading a profile page, and mark the ones that can be skipped on a repeat visit.
  - Choose the transport for a file download, game position updates, a DNS lookup, a video call and a payment API, with one sentence each.
  - Describe what a video call does about a lost packet, and why it does not ask for it again.

#### SD-G1.3 HTTP Semantics

- Content ID: `system-design.networking-fundamentals.http-semantics`.
- Subtier: Gold 1.
- Triggers: "stateless", "status code", "header", "cookie", "logged in".
- Subskills:
  1. Name the parts of a request and a response.
  2. Sort status codes into success, redirect, client error and server error, and say who has to act on each.
  3. Explain statelessness: each request carries everything the server needs.
  4. Explain how a cookie or a token gives a stateless protocol a logged-in user.
  5. Say what a persistent connection changes and what it does not.
- Drills: trace (a login followed by two authenticated requests, with the headers each one carries); predict (the status code for eight scenarios); implement (write the response for a failed validation); trigger (classify a failure as the client's fault or the server's).
- Visualisation (`lanes`): Client and server lanes exchange a request and a response per step, with the header table of each message shown.
- Primer: Hello Interview: [Networking Essentials for System Design Interviews](https://www.hellointerview.com/learn/system-design/core-concepts/networking-essentials).
- Draft from vault notes: `http`.
- Multiple-choice recall: distractors are built on the ideas that the server remembers the previous request; that 401 and 403 mean the same thing; that every failure is a 500.
- Structured-response questions:
  - Give the status code for eight described outcomes and justify the two hardest.
  - Explain how a server knows who is calling on the third request of a session.
  - Write the full request and response for creating a resource.

#### SD-G2.1 REST Resource Design

This subconcept is written out in full under [Worked example 2](#worked-example-2-sd-g21-rest-resource-design).

- Content ID: `system-design.api-design.rest-resource-design`.
- Subtier: Gold 2.
- Triggers: "design the API", "clients need to create, read, update and delete", "endpoints", "how does the client talk to the server".
- Subskills:
  1. Derive resources from the core entities and name them as plural nouns.
  2. Choose the method and the status code for each operation.
  3. Explain safe and idempotent methods and what they mean for retries.
  4. Put each input in the right place: path, query string, body, or the auth token.
  5. Model relationships as nested or flat resources.
  6. Hear when REST is the wrong default and name the alternative.
- Drills: trace (a sequence of requests, give the status code and the server state after each); predict (which calls are safe and which are idempotent); implement (write the endpoints for a set of entities); trigger (choose the API style for a requirement).
- Visualisation (`system`): Client, API server and database are joined by arrows; each step moves one request or response along an arrow and shows the rows it changes.
- Primer: Hello Interview: [API Design for System Design Interviews](https://www.hellointerview.com/learn/system-design/core-concepts/api-design).
- Draft from vault notes: `express-and-rest-api`, `http`.
- Multiple-choice recall: distractors are built on the ideas that an endpoint is named after the action; that idempotent means the response is identical each time; that the caller's identity can be read from the request body.
- Structured-response questions:
  - Design the API for a library lending desk with books, members and loans.
  - Design the API for to-do lists that can be shared with other users.
  - Design the API for a blog with posts, comments and likes.
  - Design the API for a car park with spaces, tickets and payments.
  - Design the API for a classroom quiz app with quizzes, questions and attempts.
  - Design the API for pull requests on a code hosting site.
- Design questions:
  - Write only the API step for these, as a structured response, then compare with the API section of the breakdown.
  - Hello Interview: [Design a URL Shortener Like Bitly](https://www.hellointerview.com/learn/system-design/problem-breakdowns/bitly).
  - Hello Interview: [Design a File Storage Service Like Dropbox](https://www.hellointerview.com/learn/system-design/problem-breakdowns/dropbox).
  - Hello Interview: [Design a Ticket Booking Site Like Ticketmaster](https://www.hellointerview.com/learn/system-design/problem-breakdowns/ticketmaster).

#### SD-G2.2 API Patterns and Security

- Content ID: `system-design.api-design.api-patterns`.
- Subtier: Gold 2.
- Triggers: "a very long list", "safe to retry", "charged twice", "who is calling", "too many requests".
- Subskills:
  1. Compare offset and cursor pagination, and say what goes wrong with offsets when rows are being inserted.
  2. Make a create call retry-safe with a client-generated idempotency key that the server stores with the result.
  3. Return errors in one consistent shape, and tell a breaking change from a compatible one.
  4. Tell authentication from authorisation, and take the caller's identity from the verified token.
  5. Check permission on every request against the resource being touched.
  6. Explain what rate limiting protects and what the client sees when it is limited.
- Drills: trace (two pages fetched with offsets while a row is inserted between them, then a request through token verification and the permission check); predict (the response to a repeated request that carries the same idempotency key, and which of six requests are rejected); implement (the response shape of a paginated list); trigger (name the pattern a requirement calls for).
- Visualisation (`system`): A request passes an authentication step and an authorisation step, and a retried request is answered from the idempotency table; each step shows one check or one table row.
- Primer: Hello Interview: [API Design for System Design Interviews](https://www.hellointerview.com/learn/system-design/core-concepts/api-design).
- Draft from vault notes: `express-and-rest-api`, `network-security-goals`.
- Multiple-choice recall: distractors are built on the ideas that offset pagination is stable while rows are inserted; that the server generates the idempotency key; that being authenticated means being authorised; that an ID in the request proves who is calling.
- Structured-response questions:
  - Add pagination to a feed that receives new posts all the time.
  - Make a payment creation call safe to retry.
  - For five endpoints of a notes app, state who may call each and where the check runs.
  - Explain what is wrong with a delete call that takes the user ID as a query parameter.

#### SD-G3.1 Processes versus Threads

- Content ID: `system-design.processes-and-threads.processes-versus-threads`.
- Subtier: Gold 3.
- Triggers: "isolated from each other", "shares memory", "one crash takes everything down", "context switch", "spawn a worker".
- Subskills:
  1. Define a process as a running program with its own address space.
  2. Define a thread as a path of execution inside a process that shares the heap and has its own stack.
  3. Compare the cost of creating, switching and communicating for each.
  4. Explain the trade between isolation and cheap sharing.
  5. Say which variables two threads of one program share.
- Drills: trace (two threads and a second process writing to a variable, and who sees each write); predict (what survives when one thread raises an unhandled error against when one process is killed); implement (choose threads or processes for four designs); trigger (hear "isolated" and "shared" in a requirement).
- Visualisation (`frames` + `lanes`): Each process is a box with its own heap, and each thread has its own stack inside it; each step is one write, shown in every place that can see it.
- Primer: [Operating Systems: Three Easy Pieces, chapter 4, The Process (PDF)](https://pages.cs.wisc.edu/~remzi/OSTEP/cpu-intro.pdf); [Operating Systems: Three Easy Pieces, chapter 26, Concurrency: An Introduction (PDF)](https://pages.cs.wisc.edu/~remzi/OSTEP/threads-intro.pdf); [Python library: threading](https://docs.python.org/3/library/threading.html); [Python library: multiprocessing](https://docs.python.org/3/library/multiprocessing.html).
- Draft from vault notes: `process`, `thread`, `interprocess-communication`, `process-scheduling`.
- Multiple-choice recall: distractors are built on the ideas that each thread has its own heap; that two processes share variables by default; that threads are the safer choice because they are cheaper.
- Structured-response questions:
  - A browser runs each tab as a process and a web server runs each request on a thread.
    Explain both choices.
  - Mark the shared variables in a given 15-line threaded program.
  - Explain what a context switch saves and restores, and why it costs time.

#### SD-G3.2 Race Conditions and Mutual Exclusion

- Content ID: `system-design.processes-and-threads.race-conditions-and-mutual-exclusion`.
- Subtier: Gold 3.
- Triggers: "two requests at the same time", "lost update", "wrong only under load", "shared counter".
- Subskills:
  1. Define a race condition as a result that depends on the order in which threads are scheduled.
  2. Break `x += 1` into read, add and write, and show an interleaving that loses an update.
  3. Mark the critical section of a function.
  4. Protect it with a lock and state what the lock guarantees.
  5. Explain why the bug appears rarely and why testing may not find it.
- Drills: trace (an interleaving of two threads step by step, with the shared value after each step); predict (the possible final values of a counter after two threads each add 100 times); implement (place the lock around the smallest correct section); trigger (find the shared mutable state in a description).
- Visualisation (`lanes`): Two thread lanes run beside a shared variable; each step runs one read, add or write from one lane, in an order the player chooses.
- Primer: [Operating Systems: Three Easy Pieces, chapter 26, Concurrency: An Introduction (PDF)](https://pages.cs.wisc.edu/~remzi/OSTEP/threads-intro.pdf); [Operating Systems: Three Easy Pieces, chapter 28, Locks (PDF)](https://pages.cs.wisc.edu/~remzi/OSTEP/threads-locks.pdf); [Python library: threading](https://docs.python.org/3/library/threading.html).
- Draft from vault notes: `critical-section-problem`.
- Multiple-choice recall: distractors are built on the ideas that `x += 1` is a single step; that a race shows up on every run; that a faster machine removes a race.
- Structured-response questions:
  - Show the interleaving of two deposits that loses one of them.
  - Add a lock to a given function and explain why a larger locked region would be worse.
  - Describe the same race between two web requests that update one database row.

#### SD-G4.1 Relational Modelling and SQL

- Content ID: `system-design.relational-data.relational-modelling-and-sql`.
- Subtier: Gold 3.
- Triggers: "entities and relationships", "one-to-many", "many-to-many", "must be unique", "report across tables".
- Subskills:
  1. Turn entities into tables with primary keys.
  2. Model one-to-many with a foreign key and many-to-many with a join table.
  3. Write a query with `WHERE`, `JOIN` and `GROUP BY`.
  4. Explain normalisation as storing each fact once, and name the anomaly it prevents.
  5. Use constraints to make an invalid state impossible to store.
- Drills: trace (the rows a join produces from two small tables); predict (the result of a `GROUP BY` with a `HAVING` clause); implement (the schema for three related entities); trigger (name the relationship type in a described requirement).
- Visualisation (`mapping`): Two tables are shown as rows; each step of a join pairs one row from each side and adds a row to the result.
- Primer: Hello Interview: [Data Modeling for System Design Interviews](https://www.hellointerview.com/learn/system-design/core-concepts/data-modeling); [PostgreSQL documentation: The SQL Language](https://www.postgresql.org/docs/current/tutorial-sql.html).
- Draft from vault notes: `relational-model`, `relational-database-and-sql`, `entity-relationship-model`, `database-normalization`.
- Multiple-choice recall: distractors are built on the ideas that a many-to-many relationship fits in one foreign key column; that storing a fact twice is harmless; that a primary key may repeat.
- Structured-response questions:
  - Model students, courses and enrolments, with keys.
  - Write the query for courses with more than 30 students.
  - Find the update anomaly in a given table and fix the schema.
  - Model a "follows" relationship between users.

#### SD-G4.2 Transactions and ACID

- Content ID: `system-design.relational-data.transactions-and-acid`.
- Subtier: Gold 3.
- Triggers: "all or nothing", "transfer", "must not be lost once confirmed", "both steps or neither".
- Subskills:
  1. Group statements into a transaction and explain commit and rollback.
  2. State each of the four ACID properties in one sentence.
  3. Describe the database after a crash between two updates, with and without a transaction.
  4. Show two concurrent transactions that lose an update.
  5. Say when a transaction is needed and when it is not.
- Drills: trace (the table state after each statement of a transaction that rolls back); predict (the balance after two interleaved transfers without isolation); implement (wrap two updates in a transaction); trigger (hear "all or nothing" in a requirement).
- Visualisation (`lanes` + `mapping`): Two transaction lanes run beside a table; each step runs one statement, and uncommitted changes are drawn differently from committed ones.
- Primer: [PostgreSQL documentation: Transactions](https://www.postgresql.org/docs/current/tutorial-transactions.html).
- Draft from vault notes: `database-transaction-and-acid`, `write-ahead-logging-and-recovery`, `serializability`.
- Multiple-choice recall: distractors are built on the ideas that atomic means fast; that a committed change can be lost in a crash; that isolation means transactions run one after another.
- Structured-response questions:
  - Write a money transfer as one transaction and say what each ACID property guarantees for it.
  - Describe what a customer sees if the server crashes halfway, with and without the transaction.
  - Show two concurrent withdrawals that overdraw an account.

### System design: Platinum

Certifies: Concurrency versus parallelism, when to multithread, and load balancing.
Platinum takes one service and makes it concurrent, then makes it more than one machine.

#### SD-P1.1 Concurrency versus Parallelism

- Content ID: `system-design.concurrency.concurrency-versus-parallelism`.
- Subtier: Platinum 1.
- Triggers: "waiting on the network", "CPU-heavy", "use all the cores", "many connections at once", "should this be multithreaded".
- Subskills:
  1. Define concurrency as making progress on several tasks by interleaving, and parallelism as running at the same instant on several cores.
  2. Classify a workload as I/O-bound or CPU-bound.
  3. Choose threads or an event loop for I/O-bound work and processes for CPU-bound work in Python, and explain the global interpreter lock.
  4. Bound the speedup from more cores by the fraction of the work that is serial.
  5. Name the costs of more threads: memory, switching, and harder reasoning.
- Drills: trace (three tasks with waits on one core, then on two cores, and the finish time of each); predict (the speedup of a job that is 25 percent serial on 8 cores); implement (choose a concurrency model for six workloads); trigger (decide from a description whether multithreading helps at all).
- Visualisation (`lanes`): Each core is a lane and tasks are coloured blocks with gaps where they wait; each step advances time and shows which task holds each core.
- Primer: primer written in-app.
- Reference: [Python library: threading](https://docs.python.org/3/library/threading.html); [Python library: asyncio](https://docs.python.org/3/library/asyncio.html); [Python library: multiprocessing](https://docs.python.org/3/library/multiprocessing.html).
- Draft from vault notes: `parallelism-vs-concurrency`, `thread`, `process-scheduling`.
- Multiple-choice recall: distractors are built on the ideas that concurrency and parallelism are the same thing; that more threads always means more speed; that Python threads run CPU-bound code on several cores at once.
- Structured-response questions:
  - For six workloads, say I/O-bound or CPU-bound and choose threads, an event loop or processes.
  - An image-resizing job in Python does not get faster with threads.
    Explain why and fix it.
  - Explain why 1,000 threads for 1,000 slow HTTP calls is worse than a pool of 50.
  - Estimate the best possible speedup on 8 cores when a quarter of the work is serial.

#### SD-P1.2 Synchronisation and Deadlock

- Content ID: `system-design.concurrency.synchronisation-primitives`.
- Subtier: Platinum 1.
- Triggers: "at most N at once", "producer and consumer", "hangs under load", "each is waiting for the other".
- Subskills:
  1. Tell a mutex from a counting semaphore and give one use for each.
  2. Explain that waiting on a condition variable releases the lock, and that the condition must be rechecked in a loop.
  3. Prefer a thread-safe queue to hand-written locking for a producer and a consumer.
  4. State the four conditions that must all hold for a deadlock.
  5. Build a wait-for graph and find the cycle.
  6. Prevent deadlock by acquiring locks in one global order, or with a timeout and a retry.
- Drills: trace (a buffer of size 2 with one producer and two consumers, then two transfers that lock two accounts in opposite order); predict (the failure when `if` replaces `while` around a wait, and whether a given schedule deadlocks); implement (limit a function to ten concurrent callers); trigger (choose a lock, a semaphore, a condition variable or a queue, and name the condition a fix removes).
- Visualisation (`lanes` + `graph`): Thread lanes run beside the shared queue or the locks; each step lets one thread run until it blocks, and a wait-for graph gains an edge until a cycle closes.
- Primer: [Operating Systems: Three Easy Pieces, chapter 30, Condition Variables (PDF)](https://pages.cs.wisc.edu/~remzi/OSTEP/threads-cv.pdf); [Operating Systems: Three Easy Pieces, chapter 31, Semaphores (PDF)](https://pages.cs.wisc.edu/~remzi/OSTEP/threads-sema.pdf); [Operating Systems: Three Easy Pieces, chapter 32, Common Concurrency Problems (PDF)](https://pages.cs.wisc.edu/~remzi/OSTEP/threads-bugs.pdf); [Python library: threading](https://docs.python.org/3/library/threading.html).
- Draft from vault notes: `semaphore`, `condition-variable`, `deadlock`, `critical-section-problem`.
- Multiple-choice recall: distractors are built on the ideas that a mutex and a semaphore are interchangeable; that a woken thread can assume its condition holds; that two of the four conditions are enough for a deadlock; that deadlock and livelock are the same thing.
- Structured-response questions:
  - Limit a crawler to ten downloads at a time.
  - Trace a bounded buffer through a given schedule.
  - Show the schedule that deadlocks two opposite transfers, then fix it with lock ordering.

#### SD-P2.2 Scaling Out and Load Balancing

- Content ID: `system-design.scaling-a-service.load-balancing`.
- Subtier: Platinum 2.
- Triggers: "more traffic than one server can take", "logged out after a deploy", "spread the traffic", "health check", "many services behind one entry point".
- Subskills:
  1. Compare a bigger machine with more machines, and give the limit of each.
  2. Define a stateless service, and move sessions, uploads and scheduled jobs out of the instance.
  3. Say what a load balancer does: spreads requests and stops sending to unhealthy instances.
  4. Compare round robin, least connections and hashing, and match each to a workload.
  5. Compare layer 4 with layer 7 by what each can see and what each costs.
  6. Say what an API gateway adds at the edge: routing, authentication and rate limiting.
- Drills: trace (three requests from one user landing on two instances, with and without a shared session store, then six requests through round robin with one unhealthy instance); predict (what users see when one of three instances dies); implement (list what must move out of a given server, and choose the algorithm for three workloads); trigger (decide between scaling up and scaling out, and hear when a requirement needs layer 7 routing).
- Visualisation (`system` + `keyspace`): One server becomes several behind a balancer; each step assigns one request to an instance, with a running count per instance, a mark on unhealthy ones, and the place where the request finds its state.
- Primer: Hello Interview: [Networking Essentials for System Design Interviews](https://www.hellointerview.com/learn/system-design/core-concepts/networking-essentials); Hello Interview: [Key Technologies](https://www.hellointerview.com/learn/system-design/in-a-hurry/key-technologies); Hello Interview: [API Gateway Deep Dive for System Design Interviews](https://www.hellointerview.com/learn/system-design/deep-dives/api-gateway).
- Draft from vault notes: `web-application-architecture`.
- Multiple-choice recall: distractors are built on the ideas that adding instances needs no change to where state is kept; that round robin evens out load when requests differ widely in cost; that a layer 4 balancer can route by URL path; that a gateway and a load balancer do the same job.
- Structured-response questions:
  - List everything a given server keeps in memory or on disk that blocks adding a second server, and say where each should go.
  - Choose an algorithm for short identical requests, for WebSocket connections of very different lengths, and for a cache tier.
  - Remove the load balancer as a single point of failure.
  - Sort six concerns into gateway or service.

#### SD-P2.3 Timeouts, Retries and Circuit Breakers

- Content ID: `system-design.scaling-a-service.timeouts-retries-and-circuit-breakers`.
- Subtier: Platinum 2.
- Triggers: "the downstream service is slow", "retry", "cascading failure", "everything timed out at once".
- Subskills:
  1. Give every network call a timeout and explain what happens without one.
  2. Retry only operations that are idempotent.
  3. Use exponential backoff with jitter and explain what each part prevents.
  4. Walk a circuit breaker through closed, open and half-open.
  5. Show how retries at several layers multiply load.
- Drills: trace (a call chain three services deep where the bottom one slows down); predict (the number of calls that reach the bottom when each of three layers retries three times); implement (a retry policy for a described call); trigger (decide which of five calls are safe to retry).
- Visualisation (`lanes` + `system`): Caller and callee lanes show requests, timeouts and retries on a time axis, with the breaker state drawn above the caller.
- Primer: Hello Interview: [Networking Essentials for System Design Interviews](https://www.hellointerview.com/learn/system-design/core-concepts/networking-essentials).
- Multiple-choice recall: distractors are built on the ideas that every call is safe to retry; that retrying at once helps a struggling service; that an open circuit breaker keeps sending requests.
- Structured-response questions:
  - A payment provider sometimes takes 30 seconds to answer.
    Set the timeout and retry policy and justify each number.
  - Show how retries at three layers turn one failure into 27 calls.
  - Walk a circuit breaker through one outage and one recovery.

#### SD-P3.1 Protocol Choice

- Content ID: `system-design.communication-styles.protocol-choice`.
- Subtier: Platinum 2.
- Triggers: "different clients need different fields", "service to service", "push updates to the browser", "both directions", "live".
- Subskills:
  1. Default to REST and say what would make you leave it.
  2. Choose GraphQL when clients need differently shaped responses, and name its costs.
  3. Choose gRPC for typed, efficient calls between internal services.
  4. Compare polling, long polling, server-sent events and WebSockets by direction and by connection cost.
  5. Explain why long-lived connections make load balancing and deploys harder.
- Drills: trace (the messages exchanged under polling, long polling, SSE and WebSockets for the same three events); predict (the number of requests per minute under each); implement (choose a protocol for five features); trigger (hear the phrase in a requirement that rules REST out).
- Visualisation (`lanes`): Client and server lanes show the message pattern of one protocol at a time, and the player steps through the same three events under each.
- Primer: Hello Interview: [Networking Essentials for System Design Interviews](https://www.hellointerview.com/learn/system-design/core-concepts/networking-essentials); Hello Interview: [API Design for System Design Interviews](https://www.hellointerview.com/learn/system-design/core-concepts/api-design).
- Draft from vault notes: `express-and-rest-api`.
- Multiple-choice recall: distractors are built on the ideas that WebSockets are the best choice for every live feature; that GraphQL removes the need to think about query cost; that gRPC suits a public browser client.
- Structured-response questions:
  - Choose a protocol for a public CRUD API, an internal pricing service, live scores, shared cursors, and a dashboard that refreshes each minute.
  - Explain what SSE cannot do that WebSockets can, and why SSE is still often the better choice.
  - Describe the N+1 query problem in a GraphQL resolver.

#### SD-P4.1 Database Indexing

- Content ID: `system-design.storage-fundamentals.database-indexing`.
- Subtier: Platinum 3.
- Triggers: "the query is slow", "full table scan", "look up by", "sorted by", "between two dates".
- Subskills:
  1. Describe an index as a separate sorted structure that maps a key to the location of a row.
  2. Explain why a B-tree serves both equality and range lookups in O(log n).
  3. State what each index costs on writes and in storage.
  4. Order the columns of a composite index and apply the leftmost-prefix rule.
  5. Choose indexes from the `WHERE` and `ORDER BY` of the real queries.
- Drills: trace (the path of a lookup down a three-level B-tree); predict (which of four queries can use a given composite index); implement (propose indexes for a query list); trigger (decide whether a slow query is an indexing problem).
- Visualisation (`tree` + `mapping`): A B-tree is drawn above the table; each step follows one pointer down a level and finally highlights the row it reaches.
- Primer: [Use The Index, Luke: Anatomy of an SQL Index](https://use-the-index-luke.com/sql/anatomy); [PostgreSQL documentation: Indexes](https://www.postgresql.org/docs/current/indexes.html); [PostgreSQL documentation: Multicolumn Indexes](https://www.postgresql.org/docs/current/indexes-multicolumn.html).
- Draft from vault notes: `database-index`, `b-plus-tree`, `hash-table-index`.
- Multiple-choice recall: distractors are built on the ideas that an index speeds up every query; that an index costs nothing on writes; that the column order of a composite index does not matter.
- Structured-response questions:
  - Propose indexes for four queries on an orders table and say which queries each one serves.
  - Explain why an index on country then city does not help a query on city alone.
  - Give two reasons not to index every column.

#### SD-P4.2 Data Models and Choosing a Database

- Content ID: `system-design.storage-fundamentals.data-model-options`.
- Subtier: Platinum 3.
- Triggers: "which database", "flexible schema", "access pattern", "lookup by key only", "search by text".
- Subskills:
  1. Start from the queries the application runs, then choose the model.
  2. Describe relational, document, key-value and wide-column stores by what each makes easy.
  3. Default to a relational database and state what is given up with each departure.
  4. Explain denormalisation as faster reads paid for with harder writes.
  5. Add a search-optimised store for text queries and keep it fed from the primary store.
- Drills: trace (the reads needed to render one page under a normalised and a denormalised model, then a write and its arrival in a search index); predict (what must be updated when a duplicated field changes, and which query becomes impossible after a move to a key-value store); implement (model an entity as rows and as a document); trigger (match five access patterns to a store type).
- Visualisation (`mapping` + `system`): The same entity is shown stored three ways, and a primary store feeds a search index; each step of a query highlights the rows or documents that must be read.
- Primer: Hello Interview: [Data Modeling for System Design Interviews](https://www.hellointerview.com/learn/system-design/core-concepts/data-modeling); Hello Interview: [Key Technologies](https://www.hellointerview.com/learn/system-design/in-a-hurry/key-technologies); Hello Interview: [DynamoDB Deep Dive for System Design Interviews](https://www.hellointerview.com/learn/system-design/deep-dives/dynamodb).
- Draft from vault notes: `relational-vs-document-database`, `mongodb-document-database`, `database-normalization`.
- Multiple-choice recall: distractors are built on the ideas that a non-relational store always scales better; that copied data stays consistent on its own; that the store is chosen before the queries are known; that a search index can be the source of truth.
- Structured-response questions:
  - Model a blog post with comments as rows and as a document, and list the queries each makes easy.
  - Choose and defend a database for a booking system, a chat history and product search.
  - Copy an author's name into each post and state what must happen when the name changes.
  - Explain how a search index stays in step with the primary database.

### System design: Diamond

Certifies: Core building blocks combined into small designs.
Diamond introduces the delivery framework, the core concepts and the key technologies, and ends with the designs Hello Interview marks as easy.

#### SD-D1.1 Delivery Framework

- Content ID: `system-design.delivery-framework.requirements-and-estimation`.
- Subtier: Diamond 1.
- Triggers: "design a system like", "what should it do", "how many users", "give me the high-level design", "walk me through a request".
- Subskills:
  1. Write the top three functional requirements as "users can" statements and say what is out of scope.
  2. Write non-functional requirements that are specific to this system and carry a number.
  3. Estimate only when the result would change a decision, using rough capacity numbers.
  4. List the core entities, then derive the API from the functional requirements.
  5. Describe a design, as a list of components and the calls between them, that serves each endpoint in turn.
  6. Pick deep dives from the non-functional requirements and manage the clock.
- Drills: trace (turn daily users into requests per second, then give the path of each API call across a displayed diagram); predict (which requirement a given diagram fails to serve); implement (requirements, entities, API and a component list for a named product); trigger (turn a vague quality word into a measurable requirement, and name the parts of a diagram that the requirements do not justify).
- Visualisation (`system`): A requirements panel sits beside the diagram, which is built one endpoint at a time; each step adds one requirement or the components one endpoint needs, and plays its request across them.
- Primer: Hello Interview: [System Design in a Hurry](https://www.hellointerview.com/learn/system-design/in-a-hurry/introduction); Hello Interview: [How to Prepare for System Design Interviews](https://www.hellointerview.com/learn/system-design/in-a-hurry/how-to-prepare); Hello Interview: [System Design Delivery Framework](https://www.hellointerview.com/learn/system-design/in-a-hurry/delivery).
- Draft from vault notes: `software-architecture`.
- Multiple-choice recall: distractors are built on the ideas that a longer list of requirements is a better answer; that "scalable" and "fast" are requirements; that the first design should already be scaled out; that deep dives are chosen without reference to the requirements.
- Structured-response questions:
  - Write the requirements for a URL shortener in five minutes.
  - Turn 100 million daily users who each post twice into writes per second and storage per year.
  - From a requirement list for a paste-sharing service, list the entities, write the API, and list the components of a first design with the calls between them.
  - A displayed diagram has three caches and early sharding.
    Name the parts that the requirements do not justify.

#### SD-D2.1 Caching

- Content ID: `system-design.core-concepts.caching`.
- Subtier: Diamond 1.
- Triggers: "read-heavy", "the same data is requested again and again", "reduce load on the database", "slightly stale is fine".
- Subskills:
  1. Choose where to cache: client, CDN, in-process or an external cache.
  2. Write the cache-aside read path and the invalidation on write.
  3. Choose an eviction policy and a time to live.
  4. Name the failure modes: stampede, stale data and hot keys, with one fix for each.
  5. Say what should not be cached.
- Drills: trace (a miss, a hit, an update and an expiry on one key); predict (what a reader sees between a database write and the invalidation); implement (the read path); trigger (decide whether a slow read needs a cache or an index).
- Visualisation (`system`): A request goes from service to cache to database; each step shows a hit or a miss, the value stored, and its remaining time to live.
- Primer: Hello Interview: [Caching for System Design Interviews](https://www.hellointerview.com/learn/system-design/core-concepts/caching).
- Draft from vault notes: `locality-of-reference`.
- Multiple-choice recall: distractors are built on the ideas that a cache makes data more consistent; that every read should be cached; that a longer time to live is always better.
- Structured-response questions:
  - Add a cache to a product page and write out the miss, hit and update flows.
  - Choose a time to live for a user profile, a stock price and a list of countries.
  - A popular key expires and 5,000 requests miss together.
    Give two fixes.

#### SD-D2.2 Replication and CAP

- Content ID: `system-design.core-concepts.replication-and-cap`.
- Subtier: Diamond 2.
- Triggers: "must stay up during a failure", "read your own writes", "a stale read is acceptable", "strongly consistent", "across regions".
- Subskills:
  1. Describe leader and follower replication, synchronous and asynchronous.
  2. Explain replication lag and what a reader of a follower can see.
  3. State the choice a network partition forces: refuse requests or serve possibly stale data.
  4. Choose consistency or availability per feature and give the business reason.
  5. Name the levels between strong and eventual consistency.
- Drills: trace (a write to the leader followed by a read from a lagging follower); predict (what each side of a partition does under each choice); implement (assign a consistency need to every feature of a product); trigger (hear which features cannot tolerate a stale read).
- Visualisation (`system` + `lanes`): A leader and two followers each hold a copy of a value; each step applies a write, replicates it to one follower, or cuts a link.
- Primer: Hello Interview: [CAP Theorem for System Design Interviews](https://www.hellointerview.com/learn/system-design/core-concepts/cap-theorem).
- Multiple-choice recall: distractors are built on the ideas that a system keeps both consistency and availability during a partition; that followers are always up to date; that the choice is made once for the whole system.
- Structured-response questions:
  - For each feature of a ticketing site, choose consistency or availability.
  - Give two ways to let users read their own writes when reads go to followers.
  - Describe what each half of a partitioned two-node system does under each choice.

#### SD-D2.3 Sharding and Consistent Hashing

- Content ID: `system-design.core-concepts.sharding`.
- Subtier: Diamond 2.
- Triggers: "too much data for one machine", "partition by", "hot partition", "add or remove a node".
- Subskills:
  1. Say what should be tried before sharding.
  2. Choose a shard key that spreads load and keeps the common query on one shard.
  3. Compare range, hash and directory sharding.
  4. Name the costs: hot spots, cross-shard queries, cross-shard transactions and resharding.
  5. Show that hashing modulo N moves almost every key when N changes, and that a ring moves only the keys of one arc.
  6. Explain what virtual nodes fix.
- Drills: trace (ten writes distributed under two candidate keys, then eight keys on a four-node ring when a fifth node joins); predict (which query becomes cross-shard under each key, and how many keys move under modulo hashing and under the ring); implement (choose a shard key for a described workload); trigger (decide whether a design needs sharding at all).
- Visualisation (`keyspace`): Keys land on shards or on a ring, with a load bar per node; each step places one key, or adds or removes one node and highlights exactly the keys that change owner.
- Primer: Hello Interview: [Sharding in System Design Interviews](https://www.hellointerview.com/learn/system-design/core-concepts/sharding); Hello Interview: [Consistent Hashing for System Design Interviews](https://www.hellointerview.com/learn/system-design/core-concepts/consistent-hashing).
- Draft from vault notes: `hash-function`.
- Multiple-choice recall: distractors are built on the ideas that sharding is the first answer to load; that any column makes a good shard key; that modulo hashing moves few keys when a node is added; that a ring spreads load evenly without virtual nodes.
- Structured-response questions:
  - Choose a shard key for chat messages, for orders, and for a multi-tenant product with one very large tenant.
  - Explain why sharding by creation date creates a hot shard.
  - With four nodes and eight given key hashes, compute which keys move when a fifth node joins, under modulo and under a ring.

#### SD-D3.1 Blob Storage and CDN

- Content ID: `system-design.building-blocks.blob-storage-and-cdn`.
- Subtier: Diamond 3.
- Triggers: "images or video", "large files", "upload", "resume", "users around the world".
- Subskills:
  1. Store the bytes in object storage and the metadata in the database.
  2. Use a presigned URL so that the client uploads and downloads directly.
  3. Explain how a CDN serves from a location near the user and when it goes back to the origin.
  4. Split a large upload into parts and resume it by tracking the parts.
  5. Keep the metadata row in step with object storage by acting on the completion event.
  6. Say why file bytes should not pass through the application servers.
- Drills: trace (an upload with a presigned URL, then a first and a second download through a CDN); predict (what the database row for an uploaded file contains); implement (the upload flow as numbered steps); trigger (spot the requirement that calls for object storage).
- Visualisation (`system`): Client, service, object store and CDN are joined by arrows; each step moves one message, and the bytes visibly bypass the service.
- Primer: Hello Interview: [Key Technologies](https://www.hellointerview.com/learn/system-design/in-a-hurry/key-technologies); [Amazon S3 User Guide: Download and upload objects with presigned URLs](https://docs.aws.amazon.com/AmazonS3/latest/userguide/using-presigned-url.html); [Amazon S3 User Guide: Uploading and copying objects using multipart upload](https://docs.aws.amazon.com/AmazonS3/latest/userguide/mpuoverview.html).
- Multiple-choice recall: distractors are built on the ideas that file bytes belong in the database; that uploads must pass through the application servers; that a CDN always holds the newest version.
- Structured-response questions:
  - Design the upload path for profile photos so that the bytes never pass through the application servers.
  - Trace the first and the second request for one image from another continent.
  - Say what is stored in the database row for an uploaded video.
  - Design resumable upload for 10 GB files.

#### SD-D3.2 Queues and Streams

- Content ID: `system-design.building-blocks.queues-and-streams`.
- Subtier: Diamond 3.
- Triggers: "takes too long to do in the request", "traffic comes in bursts", "process in the background", "several consumers of the same event".
- Subskills:
  1. Use a queue to separate accepting work from doing it.
  2. Explain at-least-once delivery and why consumers must be idempotent.
  3. Describe acknowledgement, retry and a dead-letter queue.
  4. Tell a queue from a stream: a stream keeps its history and many groups can read it.
  5. Choose a partition key so that related messages stay in order, and scale consumers with a consumer group.
  6. Explain what happens when producers outrun consumers.
- Drills: trace (one message through delivery, a worker crash, redelivery and acknowledgement); predict (the effect of a duplicate delivery on a consumer that is not idempotent); implement (move one slow step of a request behind a queue); trigger (choose a queue or a stream for a requirement).
- Visualisation (`system` + `sequence`): Messages sit in a queue between a producer and workers; each step delivers, acknowledges, times out or redelivers one message.
- Primer: Hello Interview: [Key Technologies](https://www.hellointerview.com/learn/system-design/in-a-hurry/key-technologies); Hello Interview: [Kafka Deep Dive for System Design Interviews](https://www.hellointerview.com/learn/system-design/deep-dives/kafka).
- Multiple-choice recall: distractors are built on the ideas that a queue delivers each message exactly once; that a queue makes the work itself faster; that a queue and a stream are the same thing.
- Structured-response questions:
  - Move thumbnail generation out of the upload request and describe what the user sees.
  - A worker crashes halfway through a message.
    Trace what happens to the message.
  - Choose a queue or a stream for sending emails and for an activity log read by three teams.
  - Choose the partition key for ride events so that the events of each ride stay in order.

#### SD-D4.4 Small Designs

This subconcept closes Diamond.
It replaces three first-draft outlines that each covered one product.

- Content ID: `system-design.small-designs.small-designs`.
- Subtier: Diamond 3.
- Triggers: "design a URL shortener", "design a file storage service", "design a local delivery service", "far more reads than writes", "must not sell the last item twice".
- Subskills:
  1. Run the delivery framework from requirements to deep dives inside the time limit.
  2. Name the one hard part of the product and spend the deep dive on it.
  3. Choose each building block from a stated requirement, and leave out the ones that no requirement calls for.
  4. Make the common read path fast with a key lookup, a cache and a CDN.
  5. Keep large files out of the application servers with object storage, presigned URLs and chunked uploads.
  6. Separate the read path that can be stale from the write path that must be consistent.
- Drills: trace (one read and one write across a displayed design); predict (the effect of a cache outage on the database, and the result of two orders for the last item); implement (the short-code scheme, the file metadata schema, or the order transaction); trigger (name the earlier subconcepts that a product statement calls for).
- Visualisation (`system`): The finished design is displayed with its read path and its write path; each step moves one request and shows a cache hit or miss, a chunk arriving, or a row changing.
- Primer: Hello Interview: [System Design Delivery Framework](https://www.hellointerview.com/learn/system-design/in-a-hurry/delivery).
- Multiple-choice recall: distractors are built on the ideas that a hash of the URL needs no collision check; that every redirect must reach the database; that a failed upload must restart from the beginning; that two orders for the last item cannot overlap.
- Structured-response questions:
  - Design a paste-sharing service with expiring links.
  - Design a photo backup service for a phone, upload only and resumable.
  - Design order placement so that the last item cannot be sold twice.
- Design questions:
  - Hello Interview: [Design a URL Shortener Like Bitly](https://www.hellointerview.com/learn/system-design/problem-breakdowns/bitly).
  - Hello Interview: [Design a File Storage Service Like Dropbox](https://www.hellointerview.com/learn/system-design/problem-breakdowns/dropbox).
  - Hello Interview: [Design a Local Delivery Service like Gopuff](https://www.hellointerview.com/learn/system-design/problem-breakdowns/gopuff).

### System design: Master

Certifies: Full standard design questions.
Master is the last tier of v1.
It covers the patterns, the technologies in depth, and the eight designs that Hello Interview marks as medium and leaves free to read.
The assignment of each design question to one subconcept is this curriculum's own choice, because most questions touch several patterns.
The gated breakdowns are replaced by structured-response prompts written for prepair.

#### SD-M1.1 Scaling Reads and Writes

- Content ID: `system-design.scaling-patterns.scaling-reads`.
- Subtier: Master 1.
- Triggers: "read-heavy", "feed", "an account with 50 million followers", "write-heavy", "burst", "counter".
- Subskills:
  1. Apply read fixes in order: indexes, denormalisation, read replicas, then caches and a CDN.
  2. Choose between building a feed when a post is written and building it when it is read, and treat accounts with very many followers differently.
  3. Handle hot keys and a stampede on expiry, and state the staleness that a cache allows.
  4. Apply write fixes in order: a suitable store, then partitioning, then queues, then batching.
  5. Absorb a burst with a queue and decide what to drop when the queue is not enough.
  6. Split a hot key, and explain what resharding involves.
- Drills: trace (a post fanned out to follower feeds, then a burst arriving at a queue in front of a store with fixed write capacity); predict (the write cost of fan-out for an account with 50 million followers, and how long a backlog takes to drain); implement (the hybrid fan-out rule, or a batching rule); trigger (decide which scaling step a described symptom calls for).
- Visualisation (`system` + `keyspace`): A new post spreads to follower feed entries one batch per step, and writes that arrive faster than the store accepts them fill a queue; each step shows which store answers a read or how deep the queue is.
- Primer: primer written in-app.
- Reference: Hello Interview: [Common Patterns](https://www.hellointerview.com/learn/system-design/in-a-hurry/patterns); Hello Interview: [Caching for System Design Interviews](https://www.hellointerview.com/learn/system-design/core-concepts/caching); Hello Interview: [Sharding in System Design Interviews](https://www.hellointerview.com/learn/system-design/core-concepts/sharding).
- Multiple-choice recall: distractors are built on the ideas that a cache is the first fix for a slow read; that building a feed on write suits an account with millions of followers; that a queue raises the write capacity of the store behind it; that sharding removes a hot key.
- Structured-response questions:
  - Decide between precomputing and computing on read for a feed where a typical user follows 200 accounts and one account has 50 million followers.
  - A dashboard query takes four seconds.
    List the fixes in the order you would try them.
  - Design a like counter for a post that receives 100,000 likes a second.
  - Traffic is ten times normal for five minutes.
    Decide what to queue and what to drop.
  - Design a photo-sharing feed with uploads, follows and a home timeline.
  - Design a notification service that sends 10 million push messages in an hour.
- Design questions:
  - Hello Interview: [Design Facebook's News Feed](https://www.hellointerview.com/learn/system-design/problem-breakdowns/fb-news-feed).

#### SD-M2.1 Real-time Updates

- Content ID: `system-design.realtime-and-asynchronous-patterns.real-time-updates`.
- Subtier: Master 1.
- Triggers: "see it instantly", "live", "chat", "who is online", "notify everyone watching".
- Subskills:
  1. Choose the client connection: polling, long polling, server-sent events or WebSockets.
  2. Get an event to the server that holds the right connection, with pub/sub or with consistent hashing.
  3. Recover missed messages after a reconnect, in order.
  4. Scale servers that hold long-lived connections.
  5. Fan one event out to a very large audience.
- Drills: trace (one message from sender to two recipients connected to different servers); predict (what a client that was offline for 30 seconds receives on reconnect); implement (the routing rule from event to connection server); trigger (decide whether a feature needs push or whether polling is enough).
- Visualisation (`system` + `lanes`): An event travels from the sender through a pub/sub layer to the connection servers and on to each client, one hop per step.
- Primer: primer written in-app.
- Reference: Hello Interview: [Common Patterns](https://www.hellointerview.com/learn/system-design/in-a-hurry/patterns); Hello Interview: [Networking Essentials for System Design Interviews](https://www.hellointerview.com/learn/system-design/core-concepts/networking-essentials).
- Multiple-choice recall: distractors are built on the ideas that polling is never the right answer; that a WebSocket connection survives a server restart; that any server can deliver to a client without knowing which server holds the connection; that messages arrive in order without a sequence number.
- Structured-response questions:
  - Deliver a new comment to 100,000 viewers of one live video.
  - A phone reconnects after 30 seconds offline.
    Get it the messages it missed, in order.
- Design questions:
  - Hello Interview: [Design a Messaging App Like WhatsApp](https://www.hellointerview.com/learn/system-design/problem-breakdowns/whatsapp).
  - Hello Interview: [Design Facebook's Live Comments System](https://www.hellointerview.com/learn/system-design/problem-breakdowns/fb-live-comments).

#### SD-M2.2 Long-Running and Multi-Step Work

- Content ID: `system-design.realtime-and-asynchronous-patterns.managing-long-running-tasks`.
- Subtier: Master 2.
- Triggers: "takes minutes", "run the user's code", "in the background", "several services must all succeed", "resume after a crash".
- Subskills:
  1. Accept the request, enqueue a job, return a job identifier, and report status by polling or by push.
  2. Scale workers on queue depth, and isolate untrusted work.
  3. Handle failure with retries, a dead-letter queue and idempotent jobs.
  4. Explain why one transaction cannot span several services, and write a saga with a compensating action for each step.
  5. Compare a central orchestrator with services reacting to each other's events.
  6. Explain how a workflow engine persists progress and replays after a crash.
- Drills: trace (a job from submission to completion with one worker crash, then a three-step saga that fails at step three and compensates); predict (what the user sees at each stage, and the state after a crash between steps two and three); implement (the job state machine, or the compensation list); trigger (decide whether an operation must leave the request path, and whether a flow needs a workflow engine or one database transaction).
- Visualisation (`system` + `lanes`): A job moves from the API to the queue, to a worker and to the results store, and a saga runs across service lanes; each step changes one status field or runs one action or compensation.
- Primer: primer written in-app.
- Reference: Hello Interview: [Common Patterns](https://www.hellointerview.com/learn/system-design/in-a-hurry/patterns); Hello Interview: [Key Technologies](https://www.hellointerview.com/learn/system-design/in-a-hurry/key-technologies); Hello Interview: [Temporal Deep Dive](https://www.hellointerview.com/learn/system-design/deep-dives/temporal).
- Multiple-choice recall: distractors are built on the ideas that a long task should hold the request open until it finishes; that a retried job is safe without idempotency; that a database transaction can span several services; that a compensating action is the same as a rollback.
- Structured-response questions:
  - Design "export my data", which takes ten minutes.
  - A worker dies halfway through a job.
    Show how the job still completes once from the user's point of view.
  - Placing an order touches inventory, payment and shipping.
    Write the saga and its compensations.
  - Design a price tracker that checks a million products every hour and alerts users when a price drops.
  - Design a job scheduler that runs tasks at a set time, with retries.
- Design questions:
  - Hello Interview: [Design a Coding Platform Like LeetCode](https://www.hellointerview.com/learn/system-design/problem-breakdowns/leetcode).
  - Hello Interview: [Design a Video Streaming Platform Like YouTube](https://www.hellointerview.com/learn/system-design/problem-breakdowns/youtube).

#### SD-M3.1 Dealing with Contention

- Content ID: `system-design.correctness-patterns.dealing-with-contention`.
- Subtier: Master 2.
- Triggers: "only one person can book it", "the last item", "double booking", "highest bid", "at the same moment".
- Subskills:
  1. Name the contended resource and the rule that must never be broken.
  2. Protect it within one database using a conditional write, a row lock, or a version check.
  3. Hold a reservation for a limited time and release it automatically.
  4. Use a distributed lock when the resource spans systems, and state its risks.
  5. Put a queue in front when contention is extreme.
- Drills: trace (two buyers and one seat under no protection, a row lock, and a version check); predict (which buyer wins and what the loser sees); implement (the conditional update); trigger (find the contended resource in a product description).
- Visualisation (`lanes` + `mapping`): Two buyer lanes run beside one database row with a version number; each step runs one statement from one buyer.
- Primer: primer written in-app.
- Reference: Hello Interview: [Common Patterns](https://www.hellointerview.com/learn/system-design/in-a-hurry/patterns); [PostgreSQL documentation: Explicit Locking](https://www.postgresql.org/docs/current/explicit-locking.html); [PostgreSQL documentation: Transaction Isolation](https://www.postgresql.org/docs/current/transaction-iso.html); Hello Interview: [CAP Theorem for System Design Interviews](https://www.hellointerview.com/learn/system-design/core-concepts/cap-theorem).
- Multiple-choice recall: distractors are built on the ideas that reading a value and then writing it back is safe under load; that a version check suits a resource everyone wants at once; that a lock with no expiry is safe; that a reservation needs no time limit.
- Structured-response questions:
  - Two users buy the last seat within five milliseconds.
    Show the schedule that double-books and three ways to prevent it.
  - Hold a seat for ten minutes while the user pays, and release it if they leave.
  - Design bidding for an online auction, where the highest bid must always win.
- Design questions:
  - Hello Interview: [Design a Ticket Booking Site Like Ticketmaster](https://www.hellointerview.com/learn/system-design/problem-breakdowns/ticketmaster).

#### SD-M4.2 Proximity-Based Services

- Content ID: `system-design.data-shape-patterns.proximity-based-services`.
- Subtier: Master 3.
- Triggers: "nearby", "within a radius", "closest drivers", "match by location".
- Subskills:
  1. Compare geohashes, quadtrees and R-trees.
  2. Use a database extension, a search store or an in-memory store for location queries.
  3. Handle objects that move often: high write rate, entries that expire.
  4. Widen the search area when there are too few results.
  5. Say when the data is small enough that none of this is needed.
- Drills: trace (a radius query over a geohash grid); predict (which neighbouring cells must also be searched); implement (choose an index for static places and for moving objects); trigger (decide whether "location" in a requirement needs a geospatial index).
- Visualisation (`grid` + `keyspace`): A map is divided into cells with their hash prefixes; each step of a query adds the cells that must be checked.
- Primer: Hello Interview: [Proximity Search in System Design Interviews](https://www.hellointerview.com/learn/system-design/deep-dives/proximity-search); Hello Interview: [Common Patterns](https://www.hellointerview.com/learn/system-design/in-a-hurry/patterns).
- Multiple-choice recall: distractors are built on the ideas that an ordinary index on latitude and longitude answers a radius query; that one geohash cell is enough to search; that moving objects can be indexed like static ones; that every location feature needs a geospatial index.
- Structured-response questions:
  - Index five million restaurants for "within 2 km".
  - Index a million drivers who each report a location every five seconds.
  - Design a run-tracking app that records routes and shows a friend's run as it happens.
- Design questions:
  - Hello Interview: [Design a Dating App Like Tinder](https://www.hellointerview.com/learn/system-design/problem-breakdowns/tinder).

#### SD-M5.3 Databases and Search in Depth

- Content ID: `system-design.technology-deep-dives.core-databases-in-depth`.
- Subtier: Master 3.
- Triggers: "PostgreSQL or DynamoDB", "partition key and sort key", "tunable consistency", "full-text search", "ranked results".
- Subskills:
  1. State what PostgreSQL gives and where a single primary runs out.
  2. Model data in DynamoDB from the access patterns, with a partition key, a sort key and secondary indexes.
  3. Describe how Cassandra partitions, replicates and writes, and reason about quorum reads and writes.
  4. Explain an inverted index, and describe documents, shards and replicas in a search store.
  5. Explain why a new document is not searchable at once, and keep the index in step with the primary database.
  6. Choose among these stores for a workload.
- Drills: trace (a write and a read under given replica, write and read counts, then an inverted index built for three short documents and a two-word query); predict (whether a read sees the latest write, and whether a document written one second ago is found); implement (the keys for a chat message table); trigger (name the store that a described access pattern points to).
- Visualisation (`keyspace` + `mapping`): A ring of replicas each holds a version of one row, and an inverted index maps each term to a document list; each step sends one read or write to some replicas, or adds the terms of one document.
- Primer: Hello Interview: [DynamoDB Deep Dive for System Design Interviews](https://www.hellointerview.com/learn/system-design/deep-dives/dynamodb); Hello Interview: [Cassandra Deep Dive for System Design Interviews](https://www.hellointerview.com/learn/system-design/deep-dives/cassandra); Hello Interview: [Elasticsearch Deep Dive for System Design Interviews](https://www.hellointerview.com/learn/system-design/deep-dives/elasticsearch); [PostgreSQL documentation: High Availability, Load Balancing, and Replication](https://www.postgresql.org/docs/current/high-availability.html).
- Draft from vault notes: `b-plus-tree`, `database-transaction-and-acid`.
- Multiple-choice recall: distractors are built on the ideas that quorum settings do not matter while every node is healthy; that a search index can be the source of truth; that a DynamoDB table is designed before the queries are known; that a new document is searchable the moment it is written.
- Structured-response questions:
  - Model chat messages in DynamoDB and in Cassandra, with keys.
  - With three replicas, decide whether writing to two and reading from two guarantees reading your own write.
  - Build the inverted index for three short documents by hand and answer a two-word query.
  - Keep a product search index in step with the product table.

#### SD-M6.1 Redis, Rate Limiters and Caches

- Content ID: `system-design.infrastructure-components.rate-limiter-and-distributed-cache`.
- Subtier: Master 3.
- Triggers: "design a rate limiter", "design a cache", "leaderboard", "limit per user", "lock".
- Subskills:
  1. Match Redis data structures to uses: strings, hashes, sorted sets and streams.
  2. Explain what in-memory, single-threaded execution gives, and what is lost if a node fails.
  3. Build a lock with an expiry and state when it is unsafe.
  4. Compare fixed window, sliding window and token bucket, and keep counters in a shared store with atomic updates.
  5. Choose between failing open and failing closed.
  6. Build a cache from a hash map and a recency list, and distribute it with consistent hashing.
- Drills: trace (sorted-set commands that maintain a leaderboard, then twelve requests through a token bucket); predict (the outcome when a lock holder pauses beyond the expiry, and the burst that a fixed window lets through at its boundary); implement (the token refill rule); trigger (decide whether a need is met by an in-memory store or needs a durable one).
- Visualisation (`mapping` + `keyspace`): The key space is shown with the value structure of each key, and a token bucket fills over time; each step runs one command or one request.
- Primer: Hello Interview: [Redis Deep Dive for System Design Interviews](https://www.hellointerview.com/learn/system-design/deep-dives/redis); Hello Interview: [API Gateway Deep Dive for System Design Interviews](https://www.hellointerview.com/learn/system-design/deep-dives/api-gateway).
- Multiple-choice recall: distractors are built on the ideas that an in-memory store keeps its data through a crash; that a lock with an expiry is always safe; that a fixed window never lets through more than its limit; that each server can count rate limits on its own.
- Structured-response questions:
  - Build a top-100 leaderboard.
  - Run a token bucket of 5 requests a second with a burst of 10 through 12 requests, and give the verdict for each.
  - The limiter's store is down.
    Decide whether to fail open or closed.
  - Design a distributed cache with eviction and a time to live, spread over several nodes.
- Design questions:
  - Hello Interview: [Design a Distributed Rate Limiter](https://www.hellointerview.com/learn/system-design/problem-breakdowns/distributed-rate-limiter).

### System design: Challenger (post-v1)

Certifies: Senior-level design.
Challenger is post-v1.
It covers the designs Hello Interview marks as hard, the advanced topics, and critique of real systems.
The player is expected to lead: propose the deep dives, quantify the trade-offs, and adapt when the examiner changes a requirement.
Its outlines keep their gated links and have no multiple-choice lines yet.

#### SD-C1.1 Dispatch and Geo at Scale

Challenger level: 1.

- Content ID: `system-design.hard-designs-led-by-one-pattern.dispatch-and-geo-at-scale`.
- Triggers: "match riders with drivers", "a location update every few seconds", "no driver gets two rides".
- Subskills:
  1. Absorb frequent location writes with an in-memory geospatial index and expiring entries.
  2. Combine a proximity query with a lock on the chosen driver.
  3. Run matching as a multi-step process with timeouts.
  4. Partition by region.
  5. Propose and order the deep dives without being asked.
- Drills: trace (a ride request from fare estimate to an accepted match, including one driver who declines); predict (what happens when two requests pick the same driver); implement (the driver lock with expiry); trigger (name the three patterns the question combines).
- Visualisation (`system` + `grid`): Drivers move on a map grid while a request travels across the diagram; each step is one location write, one query or one lock.
- Primer: Hello Interview: [Proximity Search in System Design Interviews](https://www.hellointerview.com/learn/system-design/deep-dives/proximity-search); Hello Interview: [Redis Deep Dive for System Design Interviews](https://www.hellointerview.com/learn/system-design/deep-dives/redis).
- Structured-response questions:
  - Design surge pricing by area.
- Design questions:
  - Hello Interview: [Design a Ride-Sharing Service Like Uber](https://www.hellointerview.com/learn/system-design/problem-breakdowns/uber).

#### SD-C1.2 Crawl and Pipeline Systems

Challenger level: 1.

- Content ID: `system-design.hard-designs-led-by-one-pattern.crawl-and-pipeline-systems`.
- Triggers: "crawl billions of pages", "politeness", "retry failed fetches", "deduplicate".
- Subskills:
  1. Split the work into stages joined by queues and store intermediate results.
  2. Retry with backoff and park what keeps failing.
  3. Limit request rate per domain and respect robots rules.
  4. Deduplicate by URL and by content.
  5. Turn a deadline into a machine count.
- Drills: trace (one URL through fetch, parse and enqueue, with one failed fetch); predict (the number of machines needed for a given page count and deadline); implement (the per-domain rate limit); trigger (find the bottleneck stage).
- Visualisation (`system`): A URL moves along the pipeline one stage per step, with the queue depth of each stage shown.
- Primer: Hello Interview: [Data Structures for Big Data in System Design Interviews](https://www.hellointerview.com/learn/system-design/deep-dives/data-structures-for-big-data) (gated).
- Structured-response questions:
  - Add "recrawl pages that change often" to the crawler.
- Design questions:
  - Hello Interview: [Design a Web Crawler](https://www.hellointerview.com/learn/system-design/problem-breakdowns/web-crawler).

#### SD-C1.3 Collaborative and Turn-Based Realtime

Challenger level: 1.

- Content ID: `system-design.hard-designs-led-by-one-pattern.collaborative-and-turn-based-realtime`.
- Triggers: "several people edit the same document", "conflicting edits", "both players see the same board", "reconnect to the game".
- Subskills:
  1. Explain operational transformation and CRDTs at the level of what each needs from the server.
  2. Make one server the authority on the order of operations for a document or a game.
  3. Route every participant of a session to the same server, or connect servers with pub/sub.
  4. Persist an operation log with periodic snapshots.
  5. Handle reconnection and state catch-up.
- Drills: trace (two concurrent edits arriving at the server in either order); predict (the document each client shows before and after the transform); implement (the routing rule from document to server); trigger (decide what must be strongly ordered and what need not be).
- Visualisation (`lanes`): Two client lanes and a server lane exchange operations; each step applies or transforms one operation and shows each copy of the document.
- Primer: Hello Interview: [How Figma Built Multiplayer Editing on Simplified CRDTs](https://www.hellointerview.com/learn/system-design/in-the-wild/figma-multiplayer); Hello Interview: [Real-time Updates Pattern for System Design Interviews](https://www.hellointerview.com/learn/system-design/patterns/realtime-updates) (gated).
- Structured-response questions:
  - Add cursor presence to a shared editor.
- Design questions:
  - Hello Interview: [Design a Collaborative Document Editor Like Google Docs](https://www.hellointerview.com/learn/system-design/problem-breakdowns/google-docs) (gated).
  - Hello Interview: [Design an Online Chess Platform](https://www.hellointerview.com/learn/system-design/problem-breakdowns/online-chess) (gated).

#### SD-C2.1 Streaming Aggregation

Challenger level: 2.

- Content ID: `system-design.data-intensive-designs.streaming-aggregation`.
- Triggers: "top k in the last hour", "clicks per minute", "count each event exactly once", "late events", "dashboards".
- Subskills:
  1. Aggregate a stream over time windows and handle late events with watermarks.
  2. Choose between exact counts and approximate structures.
  3. Get an exactly-once result from at-least-once delivery with deduplication and idempotent writes.
  4. Reconcile the fast path against a periodic batch recount.
  5. Store pre-aggregated results for fast queries.
- Drills: trace (events falling into one-minute windows, with one late arrival); predict (the count when one event is delivered twice); implement (the window key); trigger (decide whether a count may be approximate).
- Visualisation (`lanes` + `mapping`): Events land on a time axis divided into windows; each step adds one event to a window's counter, and a watermark line closes windows.
- Primer: Hello Interview: [Flink Deep Dive for System Design Interviews](https://www.hellointerview.com/learn/system-design/deep-dives/flink) (gated); Hello Interview: [Data Structures for Big Data in System Design Interviews](https://www.hellointerview.com/learn/system-design/deep-dives/data-structures-for-big-data) (gated); Hello Interview: [Time Series Databases for System Design Interviews](https://www.hellointerview.com/learn/system-design/deep-dives/time-series-databases).
- Structured-response questions:
  - Count unique visitors per page per day for a billion events a day.
- Design questions:
  - Hello Interview: [Design YouTube's Top K Videos Feature](https://www.hellointerview.com/learn/system-design/problem-breakdowns/top-k).
  - Hello Interview: [Design an Ad Click Aggregator](https://www.hellointerview.com/learn/system-design/problem-breakdowns/ad-click-aggregator).
  - Hello Interview: [Design a Metrics Monitoring Platform like Datadog](https://www.hellointerview.com/learn/system-design/problem-breakdowns/metrics-monitoring) (gated).

#### SD-C2.2 Search and AI Serving

Challenger level: 2.

- Content ID: `system-design.data-intensive-designs.search-and-ai-serving`.
- Triggers: "search billions of posts", "build the index yourself", "semantic search", "stream the answer as it is generated", "limited GPU capacity".
- Subskills:
  1. Build and shard an inverted index, and keep it fresh as documents arrive.
  2. Trade ranking quality against index size and latency.
  3. Explain approximate nearest-neighbour search and when it is needed.
  4. Stream a long-running model response to the client.
  5. Queue and prioritise requests for scarce compute.
- Drills: trace (a two-keyword query across index shards and the merge of their results); predict (the index growth for a given posting rate); implement (the shard routing rule); trigger (decide between keyword search, vector search and both).
- Visualisation (`system` + `mapping`): A query fans out to index shards and the partial results merge, one shard per step.
- Primer: Hello Interview: [Elasticsearch Deep Dive for System Design Interviews](https://www.hellointerview.com/learn/system-design/deep-dives/elasticsearch); Hello Interview: [Vector Databases Deep Dive for System Design Interviews](https://www.hellointerview.com/learn/system-design/deep-dives/vector-databases).
- Structured-response questions:
  - Add "search my own messages" to a chat product.
- Design questions:
  - Hello Interview: [Design Facebook's Post Search](https://www.hellointerview.com/learn/system-design/problem-breakdowns/fb-post-search).
  - Hello Interview: [Design ChatGPT](https://www.hellointerview.com/learn/system-design/problem-breakdowns/chatgpt) (gated).

#### SD-C2.3 Coordination and Change Propagation

Challenger level: 2.

- Content ID: `system-design.data-intensive-designs.coordination-and-change-propagation`.
- Triggers: "exactly one active leader", "service discovery", "keep the search index in sync", "push a configuration change to every server".
- Subskills:
  1. Say what a coordination service provides: small strongly consistent state, ephemeral entries and change notifications.
  2. Elect a leader and protect against an old leader that still believes it leads.
  3. Replace a dual write with change data capture from the database log.
  4. Say when change data capture is the wrong tool.
  5. Explain durable execution as recorded steps that are replayed.
- Drills: trace (a leader election, a pause of the leader, and a second election); predict (the damage a stale leader can do without a fencing token); implement (the change path from the database to a derived store); trigger (decide whether a need calls for coordination, for a queue, or for neither).
- Visualisation (`lanes` + `system`): Node lanes show who holds the lease over time; each step expires, acquires or checks a lease, with the current token number shown.
- Primer: Hello Interview: [ZooKeeper Deep Dive for System Design Interviews](https://www.hellointerview.com/learn/system-design/deep-dives/zookeeper) (gated); Hello Interview: [Change Data Capture in System Design Interviews](https://www.hellointerview.com/learn/system-design/deep-dives/change-data-capture) (gated); Hello Interview: [Temporal Deep Dive](https://www.hellointerview.com/learn/system-design/deep-dives/temporal).
- Structured-response questions:
  - Guarantee one active scheduler among five nodes, including during a network partition.
  - Replace a dual write to a database and a search index.

#### SD-C3.1 Money and Inventory Correctness

Challenger level: 3.

- Content ID: `system-design.correctness-at-scale-and-critique.money-and-inventory-correctness`.
- Triggers: "never charge twice", "audit trail", "ledger", "oversell", "100,000 buyers for 1,000 items", "the provider calls back later".
- Subskills:
  1. Carry idempotency from the client through to an external provider.
  2. Record money in an append-only ledger and reconcile it against the provider.
  3. Model a payment or an order as a state machine driven by retries and callbacks.
  4. Reserve scarce inventory under extreme contention without overselling.
  5. Say where consistency is bought with latency and where it is not worth it.
- Drills: trace (a payment through creation, a timeout, a retry and a late callback); predict (the ledger after a duplicate callback); implement (the state machine); trigger (name the invariant that must hold for every interleaving).
- Visualisation (`lanes` + `mapping`): Client, service and provider lanes run beside the ledger table; each step sends one message and appends or rejects one ledger row.
- Primer: Hello Interview: [How Shopify Moved Inventory Reservations from Redis to MySQL](https://www.hellointerview.com/learn/system-design/in-the-wild/shopify-inventory-reservations); Hello Interview: [Dealing with Contention Pattern for System Design Interviews](https://www.hellointerview.com/learn/system-design/patterns/dealing-with-contention) (gated).
- Structured-response questions:
  - Add refunds to a payment system without ever paying out twice.
- Design questions:
  - Hello Interview: [Design a Payment System like Stripe](https://www.hellointerview.com/learn/system-design/problem-breakdowns/payment-system) (gated).
  - Hello Interview: [Design a Stock Trading Platform Like Robinhood](https://www.hellointerview.com/learn/system-design/problem-breakdowns/robinhood) (gated).
  - Hello Interview: [Design a Flash Sale System](https://www.hellointerview.com/learn/system-design/problem-breakdowns/flash-sale) (gated).

#### SD-C3.2 Case Study Critique

Challenger level: 3.

- Content ID: `system-design.correctness-at-scale-and-critique.case-study-critique`.
- Triggers: "why did they migrate", "what would you have done", "what broke as they grew".
- Subskills:
  1. State the problem and the constraint that forced a change.
  2. Name the patterns and building blocks in the solution.
  3. Identify the trade-off the team accepted.
  4. Propose an alternative and say when it would be the better choice.
  5. Extract one lesson that applies to an interview design.
- Drills: trace (the request path before and after the change); predict (the failure the old design would hit at ten times the load); implement (a one-page critique); trigger (map a case study onto the interview question it resembles).
- Visualisation (`system`): The before and after diagrams sit side by side; each step plays the same request across both.
- Primer: Hello Interview: [In the Wild: All Posts](https://www.hellointerview.com/learn/system-design/in-the-wild).
- Structured-response questions:
  - Critique: Hello Interview: [How Discord Moved Trillions of Messages to ScyllaDB](https://www.hellointerview.com/learn/system-design/in-the-wild/discord-messages-scylladb).
  - Critique: Hello Interview: [How Slack Put Kafka in Front of Its Redis Job Queue](https://www.hellointerview.com/learn/system-design/in-the-wild/slack-job-queue).
  - Critique: Hello Interview: [How Spotify Serves Point Queries from an Exabyte Data Lake](https://www.hellointerview.com/learn/system-design/in-the-wild/spotify-data-lake-point-queries).
  - Critique: Hello Interview: [5 Techniques Meta Uses to Scale a Database to Millions of Clients](https://www.hellointerview.com/learn/system-design/in-the-wild/meta-zgateway-zippydb).

## Promotion, defence and placement games

`PLAN.md` fixes the frame: a promotion game is played at 100 RR in subtier 3, it is timed, unlabelled and cumulative, it mixes tracing, trigger naming, a coding problem and an oral defence, and the pass mark is above 80 percent.
This section says what each tier's game draws on.
The item counts, time limits and weights are assumed.

### Rules common to every promotion game

- No item shows its subconcept or pattern name.
- A tier's game draws its items from the subconcepts of that tier across all three of its subtiers, with at least one item from each subtier.
  Nothing taught in the tier is exempt, and the [Subtiers](#subtiers) table says which subconcepts each subtier holds.
- The game is cumulative, so about 60 percent of the items come from the tier being left and about 40 percent from the tiers below it.
- No item is one the player has been served before.
- Every coding item is a problem written for prepair, solved in the app editor and marked by the Python runner's hidden tests.
  The same holds for placement and rank defence games.
  It uses the patterns of the tier in a new story, so a game adds no LeetCode problems and the budget holds.
  The LeetCode sets are too small to hold back unseen problems for games.
- A subconcept's mediums are part of its tier, so the Gold and Platinum games each include one medium-level item on that tier's patterns.
- Tracing and trigger items are marked by the app.
  The oral defence is held by the examiner and marked by the judge against the rubrics of the subconcepts involved.
- Assumed weights: tracing 25 percent, trigger naming 25 percent, coding or structured response 30 percent, oral defence 20 percent.

### DSA promotion games

| Game | Time | Tracing | Trigger naming | Coding | Oral defence |
| --- | --- | --- | --- | --- | --- |
| Bronze to Silver | 25 min | Three single-function traces: a loop with an accumulator, a slice, and an alias. | Four choices of type: list, tuple, dictionary or set for described data. | One function of 10 to 15 lines in the app editor. | Explain one mutation that was visible through an alias in the player's own code or in a trace. |
| Silver to Gold | 35 min | Two multi-class traces and one Bronze trace. | Four items: inheritance or composition, which special method, stack or queue, and the Big-O of a snippet. | One small class written to a spec with an invariant. | Give the Big-O of the class's methods and defend one design choice. |
| Gold to Platinum | 60 min | One three-file trace and one linked list rewiring trace. | Six unlabelled statements across the Gold subconcepts, two of them distractors that look like hashing and are not. | One easy-level and one medium-level in-app problem, on two different Gold subconcepts. | Why this structure, the complexity, and one edge case, for the medium. |
| Platinum to Diamond | 65 min | One recursion trace with the call stack and one tree traversal with returned values. | Six statements across Gold and Platinum. | One medium-level in-app problem on a Platinum subconcept, and one easy-level problem on a Gold subconcept with a 10 minute limit. | Whether the information flowed up or down the tree, and the space used by the recursion. |
| Diamond to Master | 75 min | One stateful trace with a seeded bug. | Eight statements, including two "contiguous" statements that need different patterns. | One medium-level in-app problem on a Diamond subconcept with a 30 minute limit, and one on a Gold or Platinum subconcept with a 20 minute limit. | The invariant of the Diamond solution, and what changes if the input arrives as a stream or does not fit in memory. |
| Master to Challenger | 90 min | One DP table or one Dijkstra trace. | Eight statements, two of which need two patterns. | Two medium-level in-app problems on different Master patterns, 30 minutes each. | Both solutions, including a rejected alternative for each. |

### System design promotion games

The four parts keep their roles.
Tracing becomes following a request across a displayed diagram or timeline, with answers typed or chosen.
Trigger naming is multiple choice.
Coding becomes one structured-response question, answered in labelled fields and graded by the judge.
There is no diagram canvas.

| Game | Time | Tracing | Trigger naming | Structured response | Oral defence |
| --- | --- | --- | --- | --- | --- |
| Gold to Platinum | 30 min | Order the steps of one request, and give the status code and server state after each of six API calls. | Five requirements: transport, API style, thread or process, and whether a transaction is needed. | Write the REST API for a small product from its entities. | Which calls are safe to retry and why, and what one race condition in the product looks like. |
| Platinum to Diamond | 40 min | Step through a two-thread interleaving, and route six requests through a load balancer with one unhealthy instance. | Six requirements: concurrency model, balancing algorithm, protocol, index. | List what must change for a single-server service to run on several instances, with timeouts and retries. | What state had to move and why, and what the user sees when one instance dies. |
| Diamond to Master | 45 min | Follow a read and a write across a design with a cache and a follower, and say what a reader sees. | Six requirements, each naming one building block. | One unseen small design, answered in the fixed fields of a design question. | One deep dive chosen by the examiner from the non-functional requirements. |
| Master to Challenger | 60 min | Follow one request through a design with a queue and a contended write, including one failure. | Six requirements, each naming one pattern. | One unseen standard design at the level Hello Interview marks as medium, answered in the same fields. | Two deep dives chosen by the examiner, with numbers. |

### The Master game and Challenger

The Master to Challenger game is the last game of v1.
It draws on all eleven DSA subconcepts of Master, or all seven system design ones, and on the tiers below.
Assumed: a pass is recorded as Challenger 1, and the player then waits for Challenger content, which is post-v1.

Assumed: Challenger levels 1 to 3 are its three subtiers, and under `PLAN.md` a subtier change needs no game.
Each level's content unlocks when the player reaches that subtier.
There is no promotion out of Challenger.
The defence game for Challenger is cumulative across all three levels: one hard problem or one hard design, a speed round of one easy and one medium in DSA, and an oral defence in which the examiner changes one requirement partway through.

### Rank defence games

A defence game is a shorter promotion game for the tier the player holds.
Assumed: it has half the tracing and trigger items, one coding or structured-response item, a shortened oral defence, and about half the time.
It draws on the same pool and follows the same rules, including the pass mark and the draw across all three subtiers.

### Placement games

`PLAN.md` says new players are placed per track.
The scheme below is assumed.

- Placement is a ladder of probes, one per tier from Bronze to Master.
  A probe takes 12 minutes at Bronze, 15 at Silver, 20 at Gold, 25 at Platinum and 30 at Diamond and Master.
- A probe has one coding or structured-response item and as many trace and trigger items as its time fits, at least one of each.
  The items are spread across all three subtiers of the tier and across its patterns.
- DSA placement starts at the Gold probe.
  System design placement opens only when the player's DSA rank is Gold or higher, and it also starts at the Gold probe.
- A score above 80 percent passes the probe and the player takes the next probe up.
- A score from 40 to 80 percent ends placement in that probe's tier, at subtier 2 for 40 to 60 percent and subtier 3 for 60 to 80 percent.
- A score below 40 percent sends the player to the next probe down.
  If that lower probe was already passed, or there is none, placement ends in the failed probe's tier at subtier 1.
- Placement stops at Master.
  A player who passes the Master probe is placed at Master 3, the top of v1.
  Challenger is reached only through the Master promotion game.
- Items used in placement are not reused in that player's promotion games.
- Placement uses no LeetCode problems.

| Probe | DSA content | System design content |
| --- | --- | --- |
| Bronze | Two single-function traces, three type choices, one 8 line function. | None. |
| Silver | Two multi-class traces, three OOP or Big-O choices, one small method. | None. |
| Gold | One multi-file trace, one linked list trace, three trigger statements, one easy-level in-app problem. | One request trace, one status-code trace, three requirements, one four-endpoint API. |
| Platinum | One recursion trace, one tree trace, three trigger statements, one easy-level in-app problem on a tree. | One interleaving trace, one load balancer trace, three requirements, one structured response on making a service stateless. |
| Diamond | One stateful trace with a seeded bug, one grid trace, three trigger statements, one medium-level in-app problem. | One trace of a read through a cache and a follower, one sharding trace, three requirements, one structured response on the read path of a small design. |
| Master | One DP table trace, one graph trace, three trigger statements, one medium-level in-app problem on a Master pattern. | One trace through a queue and a contended write, one fan-out trace, three requirements, one structured response on the hard part of a standard design. |

## Worked example 1: DSA-G2.1 Hash Tracking

This is the app's first fixture, written to the level it would ship.
Its content ID is `dsa.arrays.hash-tracking`, and it sits in Gold under the pattern Arrays.
It builds on DSA-B4.1 (Dictionaries and Sets) and DSA-S4.1 (Big-O from Code Structure), and it is followed by DSA-G2.2 (Frequency Counting) and DSA-G2.3 (Complement and Index Lookup).

### Triggers

The player should think "set" on hearing any of these.

- "Have I seen this before?"
- "Does the list contain a duplicate?"
- "Which values appear in both?"
- "How many distinct values are there?"
- "Is this value one of those?" asked many times against the same collection.

### Primer

No free page teaches hash tracking as a pattern, so this primer is written in-app.
It is kept short on purpose, so that the player still has to write their own notes.

A set stores values so that the question "is x in here" is answered without looking at the other values.
Python computes a hash of x, goes to the place that hash points to, and checks only there.
That makes `x in some_set` O(1) on average, where `x in some_list` is O(n).
The price is O(n) extra memory and the rule that elements must be hashable, so numbers, strings and tuples can go in a set and lists cannot.

Hash tracking is one loop with one set.
Walk the input once.
For each element, first ask whether it is already in the set, then add it.
The set always holds exactly the elements that came before the current one.

For two collections, build a set from one and walk the other.
Python's `&`, `|` and `-` on sets do this in one expression.

A set knows whether a value was seen.
It does not know how many times or where.
When the question needs a count or a position, the structure becomes a dictionary, which is the next two subconcepts.

Reference: [Python tutorial: Data Structures](https://docs.python.org/3/tutorial/datastructures.html), the section on sets.

### Rubric

The examiner holds this table and the player does not see it.
Each row is one subskill.
The third column is what a level 4 answer sounds like when spoken.
The fourth column is the usual sign that the player is below level 4.

| # | Subskill | Opening question | A level 4 answer sounds like | Below level 4 if |
| --- | --- | --- | --- | --- |
| 1 | Hear the trigger and name a set before writing code. | "I give you a list of order numbers and ask whether any number appears twice. What do you reach for, and which words told you?" | "A set. The question is whether I have seen this value before, asked once for each element, and that is a membership question. I only need yes or no, not how many times, so a set is enough and I do not need a dictionary. If the list were already sorted I would compare neighbours and use no extra memory." | The player names a set but cannot say which words pointed to it, or reaches for a nested loop first. |
| 2 | Explain why a set answers membership in O(1) on average and a list takes O(n). | "Why is `x in seen` fast when `seen` is a set and slow when it is a list?" | "A list compares x with each element in turn, so it is O(n). A set hashes x and looks only in the place the hash points to, so it is O(1) on average. The elements have to be hashable, so numbers, strings and tuples work and lists do not. The whole scan is O(n) time and O(n) extra space, against O(n squared) for comparing every pair." | The player says "sets are faster" with no mechanism, or leaves out the space cost. |
| 3 | Write the seen-set scan with the check before the add. | "Say the loop out loud. Does the order of the two steps inside it matter?" | "For each x, if x is in the set I return True, otherwise I add it, and after the loop I return False. The check has to come first. If I add first, x is always in the set when I check, so I would return True on the very first element. I return as soon as I find a repeat, so I may not read the whole input." | The player cannot say what goes wrong when the steps are swapped. |
| 4 | Answer two-collection questions with set operations and a deduplicated result. | "Two lists. Return the values that appear in both, each one once." | "I build a set from one list, walk the other, and collect the values that are in the set into a second set, so that repeats in the second list are not reported twice. In Python that is `set(a) & set(b)`. It is O(len(a) + len(b)). If memory matters I build the first set from the shorter list. If the question wanted each value as many times as it appears in both, a set would lose that and I would need counts." | The result contains repeats, or the player uses a nested loop. |
| 5 | Compare the set solution with sorting and with brute force for given constraints. | "When would you not use a set for the duplicate question?" | "If I may not use extra memory, I sort in place and compare neighbours, which is O(n log n) time and O(1) extra space but reorders the input. If the input is already sorted, comparing neighbours is O(n) with no extra space. If n is tiny the nested loop is fine. If the elements are lists I turn them into tuples first, because lists cannot be hashed." | The player knows one solution only, or cannot give the costs of the alternative. |
| 6 | Say when a set is not enough. | "What can a set not tell you?" | "It cannot tell me how many times a value appeared or where it was. If the question says most frequent, or more than twice, I need a dictionary of counts. If it says return the indices, or within k positions, I need a dictionary from value to index. A set also has no order, so if the answer must come out in input order I walk the input and use the set only for the test." | The player tries to stretch a set to a counting or an index question. |

The examiner asks one question at a time and never supplies an answer.
When an answer is wrong, the next question is narrower and exposes the contradiction.
For subskill 3, a player who says the order does not matter is asked: "Run your version by hand on a list with one element. What does it return?"

### Drills

Every answer below was checked by running the code.

#### Drill 1: code tracing (subskill 3)

```python
def first_repeat(nums):
    seen = set()
    for i, x in enumerate(nums):
        if x in seen:
            return i
        seen.add(x)
    return -1

print(first_repeat([4, 7, 1, 7, 4]))
```

| Question | Answer |
| --- | --- |
| What is in `seen` when `i` is 2, before the check? | `{4, 7}` |
| What is printed? | `3` |
| What is in `seen` when the function returns? | `{4, 7, 1}` |
| Is the last element ever read? | No, the function returns at index 3. |

#### Drill 2: predict the output (subskill 4)

```python
a = [1, 2, 2, 3]
b = [2, 2, 3, 5]
print(sorted(set(a) & set(b)))
print(len(set(a + b)))
print([x for x in a if x in set(b)])
```

Answer: `[2, 3]`, then `4`, then `[2, 2, 3]`.
The third line keeps the repeat because it walks `a` and only tests membership, so the result is not deduplicated.

#### Drill 3: predict the output (subskill 3)

```python
def has_dup(nums):
    seen = set()
    for x in nums:
        seen.add(x)
        if x in seen:
            return True
    return False

print(has_dup([1, 2, 3]))
print(has_dup([]))
```

Answer: `True`, then `False`.
The add comes before the check, so the first element is always found.
The fix is to swap the two statements inside the loop.

#### Drill 4: implement one sub-step (subskills 3 and 4)

Task: write `common(a, b)`, which returns a sorted list of the values that appear in both lists, each value once, in O(len(a) + len(b)) time on average apart from the final sort.

Hidden tests:

- `common([4, 9, 5, 4], [9, 4, 9, 8, 4])` returns `[4, 9]`.
- `common([], [1])` returns `[]`.
- `common([1, 1], [1, 1])` returns `[1]`.

Reference solution:

```python
def common(a, b):
    seen = set(a)
    out = set()
    for x in b:
        if x in seen:
            out.add(x)
    return sorted(out)
```

`sorted(set(a) & set(b))` is also accepted.

#### Drill 5: predict the output (subskills 2 and 5)

```python
seen = set()
for pair in [[1, 2], [1, 2]]:
    seen.add(pair)
print(len(seen))
```

Answer: nothing is printed, because the first `add` raises `TypeError`.
A list is mutable, so it cannot be hashed and cannot be an element of a set.
Follow-up: change one line so that the program prints `1`.
Answer: `seen.add(tuple(pair))`.

#### Drill 6: code tracing and complexity (subskills 2 and 6)

```python
def unique_in_order(nums):
    out = []
    for x in nums:
        if x not in out:
            out.append(x)
    return out

print(unique_in_order([3, 1, 3, 2, 1]))
```

| Question | Answer |
| --- | --- |
| What is printed? | `[3, 1, 2]` |
| Which line makes this O(n squared)? | `if x not in out`, because `out` is a list. |
| How do you fix it and keep the output order? | Keep a set beside the list: test `x not in seen`, then append to `out` and add to `seen`. |

#### Drill 7: code tracing (subskill 3 on a generated sequence)

```python
def steps_until_repeat(n):
    seen = set()
    while n not in seen:
        seen.add(n)
        n = sum(int(d) ** 2 for d in str(n))
    return n, len(seen)

print(steps_until_repeat(19))
```

Answer: `(1, 5)`.
The values produced are 19, 82, 68, 100 and 1, and then 1 again.
The seen set holds five values when 1 repeats.

#### Drill 8: name the trigger (subskills 1 and 6)

Each statement is shown without a label.
The player names the pattern and the words that decided it.

| Statement | Answer |
| --- | --- |
| A door logs every badge scan of the day as a list of badge numbers. Say whether any badge was used more than once. | Hash tracking. "More than once" with a yes or no answer is "have I seen this before". |
| Two classes each hand in a list of student numbers. List the numbers that are on both lists, each once. | Hash tracking. "On both" is set intersection. |
| A procedure keeps replacing a number with the sum of the squares of its digits. Say whether it ever produces a number it has produced before. | Hash tracking. A seen set over a generated sequence. |
| Prices are given in increasing order. Say whether two of them add up to exactly 100. | Not this subconcept. "Increasing order" with "two of them" is converging pointers, DSA-G3.1. A set works but ignores the order and spends memory. |
| Given a list of words, say which word appears most often. | Not this subconcept. "Most often" needs counts, DSA-G2.2. |
| Return the positions of two numbers in an unsorted list that add up to a target. | Not this subconcept. "Positions" needs a dictionary from value to index, DSA-G2.3. |
| Find the longest stretch of a string in which no character repeats. | Not this subconcept. "Longest stretch" is a variable-length window, DSA-D1.2, which keeps a set inside it. |

### Visualisation steps

Views: `sequence` for the input and `mapping` for the set.
The code pane shows the function below with line numbers.

```python
def contains_duplicate(nums):   # 1
    seen = set()                # 2
    for x in nums:              # 3
        if x in seen:           # 4
            return True         # 5
        seen.add(x)             # 6
    return False                # 7
```

Preset A is `nums = [3, 1, 4, 1]`.

| Step | Line | Pointer | `seen` | Caption | Prediction question |
| --- | --- | --- | --- | --- | --- |
| 0 | 2 | none | empty | Create an empty set. | |
| 1 | 3 | index 0, value 3 | empty | Take 3. | |
| 2 | 4 | index 0 | empty | 3 is not in the set. | Is 3 in the set? |
| 3 | 6 | index 0 | 3 | Add 3. | |
| 4 | 3 | index 1, value 1 | 3 | Take 1. | |
| 5 | 4 | index 1 | 3 | 1 is not in the set. | Is 1 in the set? |
| 6 | 6 | index 1 | 3, 1 | Add 1. | |
| 7 | 3 | index 2, value 4 | 3, 1 | Take 4. | |
| 8 | 4 | index 2 | 3, 1 | 4 is not in the set. | Is 4 in the set? |
| 9 | 6 | index 2 | 3, 1, 4 | Add 4. | |
| 10 | 3 | index 3, value 1 | 3, 1, 4 | Take 1. | |
| 11 | 4 | index 3 | 3, 1, 4 with the entry 1 highlighted | 1 is already in the set. | Is 1 in the set, and which line runs next? |
| 12 | 5 | index 3 | 3, 1, 4 | Return True. The second 1 is never added. | What does the function return? |

Preset B is `nums = [3, 1, 4]`.
It follows steps 0 to 9, then the loop ends and line 7 returns False.

Preset C is the two-collection form, with `a = [1, 2, 2, 1]` and `b = [2, 2]`.

| Step | Pointer | `seen` | `out` | Caption |
| --- | --- | --- | --- | --- |
| 0 | none | empty | empty | Create both sets. |
| 1 | `a` index 0, value 1 | 1 | empty | Add 1 to `seen`. |
| 2 | `a` index 1, value 2 | 1, 2 | empty | Add 2 to `seen`. |
| 3 | `a` index 2, value 2 | 1, 2 | empty | 2 is already there, so the set does not change. |
| 4 | `a` index 3, value 1 | 1, 2 | empty | 1 is already there, so the set does not change. |
| 5 | `b` index 0, value 2 | 1, 2 with the entry 2 highlighted | 2 | 2 is in `seen`, so add it to `out`. |
| 6 | `b` index 1, value 2 | 1, 2 with the entry 2 highlighted | 2 | 2 is in `seen` and already in `out`, so `out` does not change. |
| 7 | none | 1, 2 | 2 | Return the contents of `out`. |

### Problem list

The links unlock after the recall match.
Before each link opens, the player writes the trigger they expect.
The subconcept has three LeetCode problems, in this order.

| Order | # | Problem | Difficulty | Lists | Why it is here |
| --- | --- | --- | --- | --- | --- |
| 1 | 217 | [Contains Duplicate](https://leetcode.com/problems/contains-duplicate/) | Easy | NC | The bare seen-set scan. |
| 2 | 349 | [Intersection of Two Arrays](https://leetcode.com/problems/intersection-of-two-arrays/) | Easy | neither | Two collections, with a deduplicated result. |
| 3 | 128 | [Longest Consecutive Sequence](https://leetcode.com/problems/longest-consecutive-sequence/) | Medium | NC, TI | Set membership in place of sorting, with a rule for where to start counting. |

- The first is the trigger with nothing else in the way.
- The second adds a second collection and a result that must not repeat.
- The third is a medium, and it opens as soon as the second is done.
  It hides the trigger: the statement never says "duplicate" or "seen", and the natural first idea is to sort.
- Three problems are enough because the eight drills above carry the repetition, and because these problems come back in spaced review without the name of the subconcept.
- Problems that were considered and left out: Intersection of Two Arrays II needs counts and so belongs to the idea of DSA-G2.2, Happy Number repeats the scan of drill 7, and Valid Sudoku is the same scan run three times.

### Relation to the fixture already in the repository

`src/content/subconcepts/hash-tracking.ts` was written before this file.
It uses the same content ID, tier and pattern.
It lists problems 217, 349 and 350.
Problem 350 is dropped under the practice budget, and problem 128 takes the third place.
Its rubric has four subskills.
The six subskills above replace those four when the content file is authored.
The table shows where each of the four goes.

| Fixture subskill | Rows of the rubric above |
| --- | --- |
| `trigger` | 1 |
| `structure-choice` | 4 and 6, and the hashability point in 2 |
| `complexity` | 2 and 5 |
| `implementation` | 3 and 4 |

The fixture's `keyPoints` correspond to the level 4 answers here, and its `misconceptions` correspond to the last column.
`PLAN.md` already schedules the content schema to grow fields for triggers, drills, visualisation steps, primers and problems.
A problem entry also needs its number, difficulty, order and the reason it is there.

### Defence prompts after an accepted submission

- "Why a set and not a list or a dictionary?"
- "What is the time and space complexity, and what would it be without the set?"
- "Give me an input where your early return fires on the second element, and one where it never fires."
- "The interviewer now says you may not use extra memory. What changes?"

### How this subconcept returns later

- Its three problems reappear in spaced review from Platinum onward, without the subconcept name, for reimplementation in the app editor.
- The Gold promotion game uses in-app problems on the same trigger, written with a different story.
- Its trigger statements are used as distractors in the trigger drills of DSA-G2.2, DSA-G2.3, DSA-G3.1 and DSA-D1.2.

## Worked example 2: SD-G2.1 REST Resource Design

This is the first API design subconcept of the system design track, written to the level the app would ship.
Its content ID is `system-design.api-design.rest-resource-design`, and it sits in Gold under the pattern API Design.
It builds on SD-G1.3 (HTTP Semantics), and it is followed by SD-G2.2 (API Patterns and Security).
Pagination, idempotency keys and versioning belong to SD-G2.2 and are not examined here.

### Triggers

- "Design the API for this."
- "Clients need to create, read, update and delete these."
- "What endpoints would you expose?"
- "How does the client talk to the server?"
- In a full design interview, the moment after the core entities are listed.

### Primer

The primer is kept short on purpose.
The full reading is Hello Interview: [API Design for System Design Interviews](https://www.hellointerview.com/learn/system-design/core-concepts/api-design), the sections on API types and REST.

A REST API exposes the things in a system, not the actions.
Start from the core entities, name each as a plural noun, and give each a URL.
An action that seems to need a verb usually creates or changes a thing: borrowing a book creates a loan, and returning it changes that loan.

The HTTP method says what is being done to the resource.
`GET` reads, `POST` creates, `PUT` replaces, `PATCH` changes part, and `DELETE` removes.
The status code says how it went: 2xx worked, 4xx means the caller must change something, 5xx means the server failed.

Two properties decide what a client may do after a timeout.
A safe method changes nothing on the server.
An idempotent method leaves the server in the same state whether it is sent once or several times.
`GET` is both, `PUT` and `DELETE` are idempotent, and `POST` is neither, so a retried `POST` can create a second resource.

Input has four homes.
The path identifies the resource, the query string filters or sorts a collection, the body carries the new data, and the auth token says who is calling.

REST is the default.
Leave it when a requirement gives a reason, which the last row of the rubric covers.

### Rubric

The examiner holds this table and the player does not see it.
The running example in the questions is a library with books, members and loans.

| # | Subskill | Opening question | A level 4 answer sounds like | Below level 4 if |
| --- | --- | --- | --- | --- |
| 1 | Derive resources from the core entities and name them as plural nouns. | "A library has books, members and loans. A member can borrow a book and return it. What are your resources?" | "Books, members and loans. I would not make an endpoint called borrow. Borrowing creates a loan, so it is a POST to loans, and returning changes that loan's status, so it is an update to one loan. Thinking of the loan as a thing also gives me somewhere to put the due date and the history, which an action endpoint would not." | The player lists verbs such as `/borrowBook`, or cannot turn an action into a resource. |
| 2 | Choose the method and the status code for each operation. | "Go through the operations on a loan and give me the method and the status code for success and for the main failure." | "Create is POST to loans and returns 201 with the new loan and its location. Reading one is GET and returns 200, or 404 if there is no such loan. Returning the book is PATCH on that loan and returns 200 with the updated loan. If the book is already out, the create returns 409, because the request was well formed and conflicts with the current state. A missing field is 400, no token is 401, and a valid token for the wrong member is 403." | Everything returns 200, or errors are reported inside a 200 body, or the player mixes up 401 and 403. |
| 3 | Explain safe and idempotent methods and what they mean for retries. | "The client sends the request that creates a loan and the connection drops before the response arrives. What should the client do, and what could go wrong?" | "The client cannot tell whether the loan was created. POST is not idempotent, so sending it again could create a second loan. Here the server refuses a second active loan for the same book, so the retry gets a 409 and the client can then read its loans to find the first one. GET, PUT and DELETE are different: sending them twice leaves the server as it was after the first, so a blind retry is fine. The general fix for POST is an idempotency key, which is the next subconcept." | The player says "just retry" for POST, or defines idempotent as "returns the same response". |
| 4 | Put each input in the right place. | "For listing a member's overdue loans, sorted by due date, tell me where each piece of input goes." | "When a librarian asks about a member, the member ID goes in the path, as `/members/{id}/loans`. When members ask about themselves I take the identity from the token and never from the URL or the body, because the client could change it. Overdue and the sort order are optional, so they go in the query string. Nothing goes in a body, because it is a GET." | The caller's identity is read from the body or the query string, or filters are put in the path. |
| 5 | Model relationships as nested or flat resources. | "Should it be loans under members, or loans on their own with a member filter? When would you choose each?" | "I nest when the child only makes sense under one parent and the parent is always known, and I keep it flat when the relation is one optional filter among several. A loan belongs to a member and to a book, so I would expose loans at the top level with filters for member and book, and I might add the nested list under members as a convenience. I would not go deeper than one level, because long nested paths are hard to keep stable." | The player nests three or four levels deep, or cannot give a rule for choosing. |
| 6 | Hear when REST is the wrong default and name the alternative. | "When would you not use REST for this system?" | "REST is my default because it is widely understood and fits create, read, update and delete. If a phone app and a web dashboard need very different fields from the same data, GraphQL lets each ask for what it needs. If two internal services call each other at a high rate, I would use an RPC framework such as gRPC for typed, compact calls. If the server has to push, such as telling a member their reserved book has arrived while the page is open, that is not request and response at all, and I would look at server-sent events or WebSockets." | The player knows only REST, or picks GraphQL or gRPC with no requirement that calls for it. |

When an answer is wrong, the next question narrows.
For subskill 3, a player who says "the client retries the POST" is asked: "The first request did reach the server. How many loans exist after the retry?"

### Drills

#### Drill 1: trace a request sequence (subskills 2 and 3)

Starting state: book 7 exists and is available, there are no loans, and members 3 and 5 exist.
Each request carries a valid token for the member named, unless stated.
The player gives the status code and the server state after each request.

| # | Request | Status | State afterwards |
| --- | --- | --- | --- |
| 1 | `GET /books/7` as member 3 | 200 | No change. |
| 2 | `POST /loans` with body `{"bookId": 7}` as member 3 | 201 | Loan 41 exists for member 3 and book 7, and book 7 is unavailable. |
| 3 | The same `POST /loans` again, sent by the client after a timeout | 409 | No change. There is still one loan. |
| 4 | `GET /loans/41` as member 5 | 403 | No change. A design that hides the existence of other members' loans returns 404, and the player should say which they chose and why. |
| 5 | `PATCH /loans/41` with body `{"status": "returned"}` as member 3 | 200 | Loan 41 is returned and book 7 is available. |
| 6 | The same `PATCH /loans/41` again | 200 | No change. Setting a field to a value it already has is idempotent. |
| 7 | `GET /members/3/loans?status=active` as member 3 | 200 | No change. The body is an empty list, not a 404. |
| 8 | `GET /books/999` as member 3 | 404 | No change. |
| 9 | `POST /loans` with an empty body as member 3 | 400 | No change. |
| 10 | `GET /books/7` with no token | 401 | No change. |

#### Drill 2: predict safe and idempotent (subskill 3)

| Call | Safe | Idempotent | Reason |
| --- | --- | --- | --- |
| `GET /books?author=le-guin` | Yes | Yes | It only reads. |
| `POST /loans` | No | No | Each call can create a new loan. |
| `PUT /members/3` with a full member body | No | Yes | The second call replaces the member with the same data. |
| `PATCH /members/3` with body `{"email": "a@example.com"}` | No | Yes | It sets a field to a value. |
| `PATCH /books/7` with body `{"copies": {"increment": 1}}` | No | No | Each call adds one more. |
| `DELETE /loans/41` | No | Yes | The loan is gone after the first call and still gone after the second, even though the second response may be 404. |

#### Drill 3: implement the endpoints (subskills 1, 2, 4 and 5)

Task: a music app has users, playlists and tracks.
Write the endpoints for these six requirements: create a playlist, rename a playlist, list my playlists, list the tracks of a playlist, add a track to a playlist, and remove a track from a playlist.

Reference answer:

| Requirement | Endpoint | Success |
| --- | --- | --- |
| Create a playlist | `POST /playlists` with the name in the body | 201 |
| Rename a playlist | `PATCH /playlists/{playlistId}` with the new name in the body | 200 |
| List my playlists | `GET /playlists`, where the owner comes from the token | 200 |
| List the tracks of a playlist | `GET /playlists/{playlistId}/tracks` | 200 |
| Add a track | `PUT /playlists/{playlistId}/tracks/{trackId}` | 204 |
| Remove a track | `DELETE /playlists/{playlistId}/tracks/{trackId}` | 204 |

Marking notes:

- `POST /playlists/{playlistId}/tracks` with the track ID in the body is also accepted for adding a track, with 201.
  The player should be able to say that the `PUT` form makes a retry harmless.
- `GET /users/{userId}/playlists` is accepted for listing another user's public playlists, and is marked down for "my playlists" if the user ID is trusted from the URL.
- Answers such as `POST /addTrackToPlaylist` or `GET /getPlaylists` fail subskill 1.

#### Drill 4: predict the flaws (subskills 1, 2, 4 and 5)

The player finds one flaw in each line of this API for an online shop.

| Endpoint as given | Flaw | Better |
| --- | --- | --- |
| `GET /getOrders?userId=12` | A verb in the path, and the caller's identity taken from the query string. | `GET /orders`, with the user taken from the token. |
| `POST /orders/12/delete` | An action in the path and the wrong method. | `DELETE /orders/12` |
| `GET /orders/12/cancel` | A `GET` that changes state, so a retry, a crawler or a cache can cancel an order. | `PATCH /orders/12` with body `{"status": "cancelled"}` |
| `POST /order`, which returns 200 with body `{"error": "out of stock"}` | A singular name, and an error hidden inside a success code. | `POST /orders`, which returns 409 with an error body. |
| `GET /users/12/orders/88/items/3/product/reviews` | Nesting that is four levels deep. | `GET /products/{productId}/reviews` |

#### Drill 5: predict where each input goes (subskill 4)

The request is "show me the second page of science fiction books published after 2010, as the logged-in member".

| Input | Goes in | Why |
| --- | --- | --- |
| Which collection | Path: `/books` | It identifies the resource. |
| Genre is science fiction | Query: `genre=science-fiction` | An optional filter. |
| Published after 2010 | Query: `publishedAfter=2010` | An optional filter. |
| Which page | Query | It changes how the collection is returned, not which collection. |
| Who is asking | Token in the `Authorization` header | The server must not trust an ID the client typed. |
| Request body | Nothing | A `GET` carries no body. |

#### Drill 6: name the trigger (subskill 6)

Each requirement is shown without a label.
The player names the API style and the words that decided it.

| Requirement | Answer |
| --- | --- |
| Outside developers will create, read and cancel invoices from their own servers. | REST. Plain create, read and update on resources, for callers who expect a conventional API. |
| The phone app shows three fields of a profile and the web dashboard shows thirty, and both teams keep asking for new endpoints. | GraphQL. Different clients need differently shaped responses from the same data. |
| The order service must ask the stock service to reserve items several thousand times a second inside the data centre. | RPC, such as gRPC. Internal, high rate, and shaped like a call to an action. |
| A rider must watch the driver's position move on a map. | Not a request and response API. The server has to push, so server-sent events or WebSockets, which SD-P3.1 covers. |
| A librarian's screen lists members and lets the librarian edit one. | REST. Nothing in the requirement argues against the default. |

### Visualisation steps

View: `system`, with three components (client, API server, database) and the `loans` table drawn inside the database.
The view is a display, and the player answers each prediction question by choosing an option or typing a value.
The scenario is the retry from drill 1, which shows why `POST` is not idempotent.

Preset A is "create a loan, lose the response, retry".

| Step | Request in flight | `loans` table | Book 7 | Caption | Prediction question |
| --- | --- | --- | --- | --- | --- |
| 0 | none | empty | available | The starting state. | |
| 1 | Client to API: `POST /loans` for book 7 | empty | available | The client asks to borrow book 7. | |
| 2 | API to database: read book 7 | empty | available | The server checks that the book is available. | |
| 3 | API to database: insert | loan 41 | unavailable | The server creates loan 41. | What status will the server send? |
| 4 | API to client: 201, shown breaking before it arrives | loan 41 | unavailable | The response is lost on the way back. | What does the client know at this point? |
| 5 | Client to API: the same `POST /loans` | loan 41 | unavailable | The client times out and sends the request again. | How many loans will exist after this request? |
| 6 | API to database: read book 7 | loan 41 | unavailable | The server sees that book 7 is already on loan. | |
| 7 | API to client: 409 | loan 41 | unavailable | The server refuses, and there is still one loan. | |
| 8 | Client to API: `GET /members/3/loans?status=active` | loan 41 | unavailable | The client asks what it holds. | |
| 9 | API to client: 200 with loan 41 | loan 41 | unavailable | The client learns that the first request had worked. | |

Preset A has a switch that removes the server's "one active loan per book" rule.
With the rule off, the server inserts loan 42 at step 6 and returns 201 at step 7, so the table ends with two loans for one book.

Preset B is "add a track with `PUT`, lose the response, retry".

| Step | Request in flight | `playlist_tracks` table | Caption |
| --- | --- | --- | --- |
| 0 | none | empty | The starting state. |
| 1 | Client to API: `PUT /playlists/9/tracks/55` | empty | The client adds track 55 to playlist 9. |
| 2 | API to database: insert if absent | row (9, 55) | The server stores the pair. |
| 3 | API to client: 204, lost | row (9, 55) | The response is lost. |
| 4 | Client to API: the same `PUT` | row (9, 55) | The client retries. |
| 5 | API to database: insert if absent | row (9, 55) | The pair is already there, so nothing changes. |
| 6 | API to client: 204 | row (9, 55) | The retry was harmless, because the request names the exact resource. |

### Question set

This set plays the role that the LeetCode set plays in a DSA subconcept.
It has multiple-choice recall questions, structured-response questions and three design questions, and the AI grades all of them.
There is no diagram canvas, so every answer is chosen or typed.

#### Multiple-choice recall

Each question has one correct option and is tied to one subskill.
The player answers closed-book.

| # | Subskill | Question | Options | Answer | What the distractors test |
| --- | --- | --- | --- | --- | --- |
| 1 | 1 | A library lets members borrow and return books. Which list of resources fits best? | A: books, members, borrow, return. B: books, members, loans. C: library. D: bookActions. | B | A and D turn actions into resources, and C hides every entity behind one name. |
| 2 | 1 | A user can like a post. Which endpoint fits a REST API best? | A: `POST /likePost?postId=9`. B: `PUT /posts/9/like`. C: `GET /posts/9/addLike`. D: `POST /posts/9` with body `{"action": "like"}`. | B | A and D carry an action, and C changes state with a `GET`. |
| 3 | 2 | A request to create a booking is well formed, but the seat was taken a moment ago. Which status code fits? | A: 400. B: 404. C: 409. D: 500. | C | 400 says the request was malformed, 404 says the seat does not exist, and 500 blames the server. |
| 4 | 2 | A valid token for member 5 is used to read a private loan of member 3. Which status code fits? | A: 401. B: 403. C: 400. D: 200 with an empty body. | B | 401 means the caller is not identified, and D hides a refusal inside a success. |
| 5 | 3 | Which statement defines an idempotent method? | A: It returns the same response every time. B: Sending it several times leaves the server in the same state as sending it once. C: It never changes anything on the server. D: It can be sent only once. | B | A is the common wrong definition, and C is the definition of safe. |
| 6 | 3 | A client times out while waiting for a response. For which request is a blind retry unsafe? | A: `GET /books/7`. B: `PUT /members/3` with a full body. C: `DELETE /loans/41`. D: `POST /loans`. | D | A, B and C are idempotent, so a repeat does no harm. |
| 7 | 4 | A member lists their own loans. Where does the server learn which member is asking? | A: a `memberId` field in the body. B: a `memberId` query parameter. C: the verified auth token. D: a `memberId` cookie set by a script in the page. | C | A, B and D all trust a value the client can change. |
| 8 | 4 | Where does an optional "only overdue" filter go? | A: a path segment, as in `/loans/overdue/true`. B: the query string. C: the body of the `GET`. D: a custom method named `FILTER`. | B | A treats a filter as identity, and C and D ignore how `GET` works. |
| 9 | 5 | Reviews belong to products, and each product belongs to a shop. Which URL lists one product's reviews? | A: `/shops/4/products/12/reviews`. B: `/products/12/reviews`. C: `/reviews/product/12/shop/4`. D: `/getReviews?product=12`. | B | A nests deeper than the product ID requires, C inverts the hierarchy, and D uses a verb. |
| 10 | 6 | A phone app shows three fields of a profile, a web dashboard shows thirty, and both teams keep asking for new endpoints. Which style fits? | A: REST with more endpoints. B: GraphQL. C: gRPC. D: WebSockets. | B | A repeats the problem, C is for internal calls, and D is for server push. |
| 11 | 6 | Which requirement cannot be met by a request and response API at all? | A: outside developers create invoices. B: an internal service checks stock 5,000 times a second. C: a rider watches the driver's position move. D: a librarian edits a member. | C | A and D are plain REST, and B is still request and response. |

#### Structured-response questions

Each question asks for the API of one small product.
The player types into five labelled fields, and the judge grades each field against the rubric and returns a level for each subskill it touches.
The examiner then asks for a defence.

| Field | What goes in it |
| --- | --- |
| Resources | The plural nouns the API exposes. |
| Endpoints | One line per operation: method, path and success status. |
| Main failure | The most important failure of one endpoint and its status code. |
| Identity | Where the server learns who is calling. |
| Retry | One call that is unsafe to send twice, and why. |

| # | Prompt | The judge looks for |
| --- | --- | --- |
| 1 | Design the API for a library lending desk with books, members and loans. | Loans as a resource, borrowing as a create that returns 201, returning as an update of the loan, 409 when the book is already out, and the member taken from the token. |
| 2 | Design the API for to-do lists that can be shared with other users. | Lists, items nested one level, membership of a list as its own resource, 403 for a user who is not a member, and identity from the token. |
| 3 | Design the API for a blog with posts, comments and likes. | A like as a resource that can be created and deleted, an idempotent way to like, and comments nested one level under posts. |
| 4 | Design the API for a car park with spaces, tickets and payments. | A ticket created on entry and updated on exit, a payment that refers to a ticket, and 409 for a second payment of the same ticket. |
| 5 | Design the API for a classroom quiz app with quizzes, questions and attempts. | An attempt as a resource with a state, answers submitted to the attempt, and 403 when a student reads another student's attempt. |
| 6 | Design the API for pull requests on a code hosting site. | Merging as a change of state on the pull request, reviews nested under it, and 409 when the merge conflicts. |

#### Design questions

The player answers only the API step for each product, in the same five fields, and the link opens after the answer is submitted.
The player then compares the answer with the API section of the breakdown.

- Hello Interview: [Design a URL Shortener Like Bitly](https://www.hellointerview.com/learn/system-design/problem-breakdowns/bitly).
- Hello Interview: [Design a File Storage Service Like Dropbox](https://www.hellointerview.com/learn/system-design/problem-breakdowns/dropbox).
- Hello Interview: [Design a Ticket Booking Site Like Ticketmaster](https://www.hellointerview.com/learn/system-design/problem-breakdowns/ticketmaster).

### Defence prompts after a structured response

- "Which of your calls can a client safely send twice, and why?"
- "Where does the server learn who is calling, for each endpoint?"
- "Show me one endpoint you considered and rejected."
- "A second client needs the same data in a different shape. Does your API change?"

### How this subconcept returns later

- Every design question from Diamond upward has an API step, and that step is marked against this rubric without naming it.
- Its trigger statements are used as distractors in the trigger drills of SD-G2.2 and SD-P3.1.
- The lost-response scenario returns in SD-G2.2 with an idempotency key, and in SD-P2.3 as the reason that only idempotent calls are retried.

## Unverified and open questions

### What was verified, and how

- Hello Interview's DSA sidebar was walked in a browser on 2026-12-12 while signed out.
  It showed an introduction page, 16 pattern sections holding 120 pages, and a "Vote For New Content" page.
- Hello Interview's system design sidebar was walked the same way.
  It showed 7 pages under In a Hurry, 9 core concepts, 32 question breakdowns, 7 patterns, 10 key technologies, 5 advanced topics, and an In the Wild section with an index and 6 posts.
- Every Hello Interview URL in this file was fetched again on 2026-12-13 and returned HTTP 200.
  The link text is the page's own title, except for a few links where I wrote a clearer label.
- Every LeetCode problem in this file was checked again on 2026-12-13 against a fresh copy of LeetCode's problem list, by number.
  Its title, URL slug, difficulty and paid flag come from that list.
  After the last edit, each problem was also queried on its own by URL slug, and every row matched.
  The file lists 108 distinct problems, and none of them is paid.
- Every other URL was fetched on 2026-12-13 and returned HTTP 200: the Python documentation, the PostgreSQL documentation, Operating Systems: Three Easy Pieces, Use The Index, Luke, and the Amazon S3 User Guide.
- NeetCode 150 was read from the `neetcode150` field of the problem data in the NeetCode GitHub repository, and Top Interview 150 from LeetCode's study plan endpoint, both on 2026-12-13.
  Each list held exactly 150 problems, and every NeetCode entry matched a LeetCode problem by its URL slug.
- The code in worked example 1 was run, and the stated outputs are the real ones.

### Decisions already made

These were open in an earlier draft and were settled on 2026-12-13.

- Neither player has Hello Interview Premium, so no gated page is a v1 primer or a v1 design question.
- v1 is Bronze to Master in DSA and Gold to Master in system design, and only Challenger is post-v1.
- The unit is called a subconcept.
- A subconcept's mediums are playable right after its easies, in every tier.
- The in-app Python runner with hidden tests is used from Bronze, and Bronze and Silver keep their in-app exercise sets.
- System design questions are multiple-choice and structured-response, graded by the AI, with no diagram canvas.
- No LeetCode Premium problem is used.
- The six subskills of worked example 1 replace the four in the existing fixture when the content is authored.
- The path to Diamond uses fewer than 100 LeetCode problems, most subconcepts have one to three, and repetition comes from in-app drills and spaced review.
- A subconcept is mastered when every subskill is at level 4.
- Where LeetCode has too few free problems, in-app exercises make up the set.
- Bronze and Silver have no LeetCode problems.
- Bit manipulation is left out.
- Coding items in promotion, placement and rank defence games are written for prepair and run in the app, and a tier's game draws from all three of its subtiers.
- 3Sum sits in Platinum, in DSA-P1.2.
- Decode String stays in DSA-G5.1 and Min Stack stays in Master.

### v1 subconcepts whose primer is written in-app

These 13 subconcepts have no free page that teaches them directly, so the app carries the primer.

- DSA-S2.3 Encapsulation and Invariants.
- DSA-S4.1 Big-O from Code Structure.
- DSA-G1.3 Elementary Sorting.
- DSA-G2.1 Hash Tracking.
- DSA-G2.2 Frequency Counting.
- DSA-G2.3 Complement and Index Lookup.
- DSA-P1.2 Sorting and Sort-First Problems.
- DSA-M8.1 Composite Data Structure Design.
- SD-P1.1 Concurrency versus Parallelism.
- SD-M1.1 Scaling Reads and Writes.
- SD-M2.1 Real-time Updates.
- SD-M2.2 Long-Running and Multi-Step Work.
- SD-M3.1 Dealing with Contention.

Worked example 1 contains the primer for DSA-G2.1.
The other primers are not drafted.

### Free primers from outside Hello Interview

| Source | Used by | What I confirmed |
| --- | --- | --- |
| Operating Systems: Three Easy Pieces, chapters 4, 26, 28, 30, 31 and 32 | SD-G3.1, SD-G3.2, SD-P1.2 | Each PDF loaded, and its first page carries the chapter title given in the link. I read the opening of each chapter, not the whole chapter. |
| PostgreSQL documentation | SD-G4.1, SD-G4.2, SD-P4.1, SD-M3.1, SD-M5.3 | Each page loaded with the title given in the link. The URLs point at the current version, so the text can change with a new release. |
| Use The Index, Luke | SD-P4.1 | The page loaded with the title given in the link. |
| Amazon S3 User Guide | SD-D3.1 | Each page loaded with the title given in the link. They describe one vendor's product, so the in-app notes should restate the idea in general terms. |
| CP-Algorithms | DSA-M1.1, DSA-M1.3, DSA-M3.4 | Each page loaded with the title given in the link. I read the opening of each, not the whole page. The code samples are in C++, so the in-app notes should restate them in Python. |
| Python documentation | Bronze and Silver, and references elsewhere | Each page loaded. |

### Gated Hello Interview pages

A page is listed here when its page data carried a premium flag for a signed-out reader.
I confirmed in a browser, on one pattern page, that such a page shows its introduction and then asks for Premium.
I did not sign in and did not try to read past any gate.
No v1 subconcept uses any of these pages as a primer or as a design question, and the build that produced this file checks that.
Some remain in the Challenger outlines, which are post-v1.
Where a v1 subconcept covers the topic of a gated page, its subskills come from the page's headings and from general knowledge of the topic, not from the full article.

Gated DSA pages (16):

- [Split Array Largest Sum](https://www.hellointerview.com/learn/code/binary-search/split-array-largest-sum).
- [Kth Smallest Element in a Sorted Matrix](https://www.hellointerview.com/learn/code/binary-search/kth-smallest-element-in-a-sorted-matrix).
- [Minimum Shipping Capacity](https://www.hellointerview.com/learn/code/binary-search/minimum-shipping-capacity).
- [Find Median from Data Stream](https://www.hellointerview.com/learn/code/heap/find-median-from-data-stream).
- [Palindrome Partitioning](https://www.hellointerview.com/learn/code/backtracking/palindrome-partitioning).
- [N-Queens](https://www.hellointerview.com/learn/code/backtracking/n-queens).
- [Shortest Path Algorithms](https://www.hellointerview.com/learn/code/graphs/shortest-path-algorithms).
- [Network Delay Time](https://www.hellointerview.com/learn/code/graphs/network-delay-time).
- [Cheapest Flights Within K Stops](https://www.hellointerview.com/learn/code/graphs/cheapest-flights-k-stops).
- [Path With Minimum Effort](https://www.hellointerview.com/learn/code/graphs/path-minimum-effort).
- [Find City with Fewest Reachable](https://www.hellointerview.com/learn/code/graphs/find-city-fewest-reachable).
- [Paint House](https://www.hellointerview.com/learn/code/dynamic-programming/paint-house).
- [Paint House II](https://www.hellointerview.com/learn/code/dynamic-programming/paint-house-ii).
- [Minimum Window Subsequence](https://www.hellointerview.com/learn/code/dynamic-programming/minimum-window-subsequence).
- [Jump Game II](https://www.hellointerview.com/learn/code/greedy/jump-game-ii).
- [Partition Labels](https://www.hellointerview.com/learn/code/greedy/partition-labels).

Gated system design pages (30):

- [Database Indexing for System Design Interviews](https://www.hellointerview.com/learn/system-design/core-concepts/db-indexing).
- [Numbers to Know for System Design Interviews](https://www.hellointerview.com/learn/system-design/core-concepts/numbers-to-know).
- [Design a Local Business Review Site Like Yelp](https://www.hellointerview.com/learn/system-design/problem-breakdowns/yelp).
- [Design a Photo Sharing App Like Instagram](https://www.hellointerview.com/learn/system-design/problem-breakdowns/instagram).
- [Design a Fitness Tracking App Like Strava](https://www.hellointerview.com/learn/system-design/problem-breakdowns/strava).
- [Design a Distributed Cache Like Redis](https://www.hellointerview.com/learn/system-design/problem-breakdowns/distributed-cache).
- [Design an Online Auction Platform Like eBay](https://www.hellointerview.com/learn/system-design/problem-breakdowns/online-auction).
- [Design a Distributed Job Scheduler Like Airflow](https://www.hellointerview.com/learn/system-design/problem-breakdowns/job-scheduler).
- [Design a News Aggregator like Google News](https://www.hellointerview.com/learn/system-design/problem-breakdowns/google-news).
- [Design a Price Tracking Service like CamelCamelCamel](https://www.hellointerview.com/learn/system-design/problem-breakdowns/camelcamelcamel).
- [Design a Notification System](https://www.hellointerview.com/learn/system-design/problem-breakdowns/notification-system).
- [Design a Stock Trading Platform Like Robinhood](https://www.hellointerview.com/learn/system-design/problem-breakdowns/robinhood).
- [Design a Collaborative Document Editor Like Google Docs](https://www.hellointerview.com/learn/system-design/problem-breakdowns/google-docs).
- [Design a Payment System like Stripe](https://www.hellointerview.com/learn/system-design/problem-breakdowns/payment-system).
- [Design a Metrics Monitoring Platform like Datadog](https://www.hellointerview.com/learn/system-design/problem-breakdowns/metrics-monitoring).
- [Design an Online Chess Platform](https://www.hellointerview.com/learn/system-design/problem-breakdowns/online-chess).
- [Design ChatGPT](https://www.hellointerview.com/learn/system-design/problem-breakdowns/chatgpt).
- [Design a Flash Sale System](https://www.hellointerview.com/learn/system-design/problem-breakdowns/flash-sale).
- [Real-time Updates Pattern for System Design Interviews](https://www.hellointerview.com/learn/system-design/patterns/realtime-updates).
- [Dealing with Contention Pattern for System Design Interviews](https://www.hellointerview.com/learn/system-design/patterns/dealing-with-contention).
- [Multi-step Processes Pattern for System Design Interviews](https://www.hellointerview.com/learn/system-design/patterns/multi-step-processes).
- [How to scale reads in your system design interview](https://www.hellointerview.com/learn/system-design/patterns/scaling-reads).
- [How to scale writes in your system design interview](https://www.hellointerview.com/learn/system-design/patterns/scaling-writes).
- [Handling Large Blobs Pattern for System Design Interviews](https://www.hellointerview.com/learn/system-design/patterns/large-blobs).
- [Managing Long Running Tasks Pattern for System Design Interviews](https://www.hellointerview.com/learn/system-design/patterns/long-running-tasks).
- [PostgreSQL Deep Dive for System Design Interviews](https://www.hellointerview.com/learn/system-design/deep-dives/postgres).
- [Flink Deep Dive for System Design Interviews](https://www.hellointerview.com/learn/system-design/deep-dives/flink).
- [ZooKeeper Deep Dive for System Design Interviews](https://www.hellointerview.com/learn/system-design/deep-dives/zookeeper).
- [Data Structures for Big Data in System Design Interviews](https://www.hellointerview.com/learn/system-design/deep-dives/data-structures-for-big-data).
- [Change Data Capture in System Design Interviews](https://www.hellointerview.com/learn/system-design/deep-dives/change-data-capture).

In system design, all seven pattern pages and 16 of the 32 question breakdowns are gated.
In Master, the free patterns overview gives each pattern a summary of 130 to 220 words, which is too short to be a primer.
So SD-M1.1, SD-M2.1, SD-M2.2 and SD-M3.1 carry the "primer written in-app" marker and list the overview as a reference.
Challenger will need free sources or in-app primers when it is scheduled.

### LeetCode Premium

No problem in this file needs LeetCode Premium, and the build checks the paid flag of every problem.
Some free Hello Interview pages are built on a Premium problem, such as [Can Attend Meetings](https://www.hellointerview.com/learn/code/intervals/can-attend-meetings) and [Graph Valid Tree](https://www.hellointerview.com/learn/code/depth-first-search/graph-valid-tree).
They still serve as primers, since the page teaches the idea without the LeetCode link.

### Not verified

- I did not check the gating page by page in a browser.
  It was read from a flag in each page's data, and the lock icons in the sidebar agreed for the pages I looked at.
- I did not check whether the In the Wild index lists more posts than the six in the sidebar.
- The Question Breakdowns index also lists four practice-only questions with no written breakdown (Food Review App, Game Leaderboard, Donations Website, GitHub Actions).
  They are not used here.
- Hello Interview's quizzes, guided practice and videos were not explored.
- Hello Interview's index of breakdowns can be filtered by pattern.
  I did not read that mapping, so the assignment of each design question to one pattern subconcept is my own.
- The assignment of each LeetCode problem to a subconcept was made from knowledge of the problems and not by reading each statement again.
  The numbers, titles and difficulties are verified, and the fit of a problem to its subconcept is a judgement that the first playthrough should correct.
- Some Hello Interview problem pages carry no LeetCode link.
  For [Copy Graph](https://www.hellointerview.com/learn/code/depth-first-search/copy-graph) and the trie pages I chose the matching LeetCode problems myself (133 and 208).
  For [Maximum Sum of Subarrays of Size K](https://www.hellointerview.com/learn/code/sliding-window/maximum-sum-of-subarrays-of-size-k) I found no exact LeetCode equivalent and listed the nearest problem (643).
- For SD-P1.1 I looked for a free primer in Hello Interview, the Python documentation and Operating Systems: Three Easy Pieces, and did not search further.
  A good free page may exist elsewhere.
- LeetCode changes difficulty labels and paid flags from time to time.
  The labels here are a snapshot.
- I read the vault's index, five course outlines and one concept note.
  The vault note names listed as drafting sources exist as files, and I did not read each one to confirm that it covers what the subconcept needs.
- `PLAN.md` plans to check LeetCode completion through an unofficial endpoint.
  I did not test that endpoint.
- Error message text differs between Python versions.
  Drill 5 of worked example 1 raises `TypeError` on every version, and the wording of the message is not part of the answer.

### Not drafted here

- The 85 v1 subconcepts are at outline level, apart from the two worked examples.
  Their drills, rubrics with level 4 answers, step tables and question sets are authored later into typed content files, with the worked examples as the template.
- Trigger statements and in-app exercise statements must be written for prepair, and only the worked examples contain any.
- System design outlines name the wrong ideas for multiple-choice distractors, and only worked example 2 contains finished questions.
- The in-app problems for promotion and placement games are not drafted.
- The Challenger outlines have no multiple-choice lines.

### Topics left out

- DSA leaves out bit manipulation, number theory, string matching algorithms, balanced trees and segment trees.
- System design leaves out observability, deployment, security beyond API basics, machine learning system design and object-oriented design.

### Open questions

1. The Master merges.
   The table under Merged subconcepts lists all of them.
   The ones most worth a second look are these.
   Union-find no longer has its own subconcept and is one subskill and one problem of DSA-M1.1.
   State-machine DP lost its only problem and is one subskill of DSA-M3.1.
   Backtracking is one subconcept with three problems, so Combination Sum and Generate Parentheses were dropped.
   Problem 105 moved to Platinum as the only LeetCode problem of DSA-P2.1, where it is the hardest problem of the tier.
   Koko Eating Bananas moved to Diamond as the third problem of DSA-D5.1.
   In system design, Kafka and large blobs were folded into the Diamond subconcepts on queues and on blob storage.
2. The end of v1.
   I assumed that passing the Master promotion game is recorded as Challenger 1 while Challenger has no content.
   The alternative is to lock that game until Challenger ships.
3. Subtiers.
   The split of each tier into three subtiers is mine, and it follows the order of the outlines.
   I also assumed that a player earns RR from the subconcepts of the current subtier.
4. Promotion game numbers.
   The time limits, item counts and weights are my assumptions, and so is one medium-level item in the Gold and Platinum games.
5. Placement.
   I assumed probes of 10 to 20 minutes, a start at Gold, and a ceiling of Master 3.
6. Question formats for system design.
   I assumed at least two multiple-choice questions per subskill, five fixed fields for an API question, and six fixed fields for a design question.
   The content schema will need to hold these.
7. Problems in neither list.
   Six v1 problems are in neither NeetCode 150 nor Top Interview 150, and the Coverage section gives the reason for each.
8. Subskill levels.
   `PLAN.md` defines level 4, and the wording of the other levels is mine.
9. Visualisation behaviour.
   Prediction mode and the absence of a play button are my additions to what Hello Interview does.
   The `lanes` and `keyspace` types go beyond the examples in the brief.
10. Object-oriented design.
    The vault has notes on UML and object-oriented design, and Hello Interview has a separate low-level design course that I did not walk.
    Decide whether it belongs in Silver, in a later track, or nowhere.
11. Challenger, which is post-v1.
    Its subconcepts were not re-partitioned, and several hold one or two problems.
    Some of its primers are gated.
    Its levels 1 to 3 are treated as subtiers with no game between them.
    DSA-C3.3 Speed Rounds has no problems of its own and may be a game mode.
12. The open question already in `PLAN.md`: what failing a rank defence costs.
    This file assumes the defence game uses the promotion game's pass mark and leaves the cost to `PLAN.md`.
