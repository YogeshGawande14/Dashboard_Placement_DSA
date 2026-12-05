import type { LearningGroup } from "@/lib/learning-tracks";
function group(id: string, title: string, entries: [string, string[]][]): LearningGroup {
  return {
    id,
    title,
    topics: entries.map(([name, children], i) => ({
      id: `${id}-${i}`,
      title: name,
      children: children.map((title, j) => ({ id: `${id}-${i}-${j}`, title, children: [] })),
    })),
  };
}
export const JAVA_GROUPS: LearningGroup[] = [
  group("java-core", "Core Java & Modern Java", [
    ["JVM Architecture & GC", ["Class loading & runtime memory", "Garbage collection & tuning"]],
    ["OOP & SOLID", ["OOP principles", "SOLID principles", "Design patterns"]],
    ["Exception Handling & Immutability", ["Checked & unchecked exceptions", "Immutable objects"]],
    ["Collections", ["HashMap", "ConcurrentHashMap", "ArrayList", "TreeMap", "PriorityQueue"]],
    ["Generics & Modern Java", ["Generics & wildcards", "Streams & lambdas", "Optional"]],
    [
      "Multithreading & Concurrency",
      ["Thread safety & synchronization", "ExecutorService", "CompletableFuture"],
    ],
  ]),
  group("java-persistence", "JDBC & Database Persistence", [
    ["Connections & Pooling", ["DriverManager & DataSource", "HikariCP connection pooling"]],
    [
      "JDBC Statements",
      ["Statement", "PreparedStatement", "CallableStatement", "ResultSets & Transactions"],
    ],
    [
      "SQL",
      [
        "Joins & subqueries",
        "Window functions",
        "Indexing & query optimization",
        "Normalization & ACID",
      ],
    ],
    [
      "Hibernate / JPA",
      ["Entity lifecycle", "Mappings & relationships", "N+1 query problem", "Caching"],
    ],
    ["MongoDB", ["Documents & queries", "Indexes & aggregation basics"]],
  ]),
  group("java-backend", "Spring & Backend", [
    ["Web Foundations", ["HTTP / HTTPS & CORS", "Maven & Servlets"]],
    ["Spring Core", ["IoC & dependency injection", "Bean lifecycle"]],
    ["Spring Boot", ["Auto-configuration", "Profiles", "Actuator", "@ControllerAdvice"]],
    ["REST APIs", ["API design & validation", "Pagination & error handling"]],
    ["Spring Security", ["Filter chain", "JWT", "RBAC", "BCrypt"]],
    ["Distributed Backend", ["Microservices fundamentals", "Apache Kafka basics"]],
  ]),
  group("java-frontops", "Frontend & DevOps", [
    ["Frontend Foundations", ["HTML5 / CSS3", "JavaScript ES6+", "Async & event loop"]],
    ["React", ["Hooks", "Routing", "Auth integration"]],
    ["Testing", ["JUnit 5", "Mockito"]],
    ["Development & Deployment", ["Git & GitHub", "Docker", "Docker Compose"]],
    ["AWS Basics", ["EC2", "RDS", "S3", "IAM"]],
  ]),
];
export const DSA_GROUPS: LearningGroup[] = [
  group("dsa-foundations", "Complexity & Foundations", [
    ["Asymptotic analysis", ["Big-O / Theta / Omega", "Amortized analysis"]],
    ["Bit Manipulation", ["Bit operations & representation", "Time / space trade-offs"]],
  ]),
  group("dsa-arrays", "Arrays, Hashing & Windows", [
    ["Arrays", ["Internal mechanics & memory", "Prefix / difference arrays"]],
    ["Hashing", ["Collision handling & load factor", "Hashing trade-offs"]],
    ["Patterns", ["Two pointers", "Sliding window"]],
  ]),
  group("dsa-search", "Binary Search & Sorting Theory", [
    ["Binary Search", ["Invariants & boundaries", "Search on answer"]],
    [
      "Sorting",
      ["Stability & in-place algorithms", "Quick sort", "Merge sort", "Heap sort", "Counting sort"],
    ],
  ]),
  group("dsa-linear", "Linked Lists, Stacks & Queues", [
    ["Linked Lists", ["Pointer mechanics & trade-offs", "Cycle detection"]],
    ["Stacks & Queues", ["Stack / queue operations", "Monotonic stacks", "Queues / deques"]],
  ]),
  group("dsa-recursion", "Recursion & Backtracking", [
    ["Recursion", ["Call stack & base cases", "Recurrence relations"]],
    ["Backtracking", ["State / choice / undo", "Pruning & search space"]],
  ]),
  group("dsa-trees", "Trees, BSTs, Heaps & Tries", [
    ["Trees & BSTs", ["Traversals", "BST operations & invariants"]],
    ["Heaps / Priority Queues", ["Heapify & complexity", "Top-k patterns"]],
    ["Tries", ["Prefix queries", "Memory trade-offs"]],
  ]),
  group("dsa-graphs", "Graphs", [
    ["Graph Foundations", ["Representations & trade-offs", "BFS / DFS"]],
    ["Shortest Paths", ["Dijkstra", "Bellman-Ford", "Floyd-Warshall"]],
    ["Ordering & Connectivity", ["Topological sort", "Union-Find", "MST: Prim / Kruskal"]],
  ]),
  group("dsa-dp", "Dynamic Programming & Greedy", [
    [
      "DP Theory",
      [
        "Optimal substructure",
        "Overlapping subproblems",
        "Memoization vs tabulation",
        "State transitions",
      ],
    ],
    ["Greedy", ["Greedy choice proofs", "When greedy fails"]],
  ]),
];
export function legacyGroup(id: string, title: string, topics: string[]): LearningGroup {
  return {
    id,
    title,
    topics: topics.map((title, i) => ({ id: `${id}-${i}`, title, legacy: title, children: [] })),
  };
}
export const JAVA_LEGACY = legacyGroup("java-saved", "Saved Java Checklist", [
  "Java fundamentals & OOP",
  "Collections & generics",
  "Exceptions & streams",
  "Concurrency & JVM",
  "SQL & JDBC",
  "Spring Core & dependency injection",
  "Spring Boot & REST APIs",
  "JPA & Hibernate",
  "Spring Security & JWT",
  "Testing: JUnit & Mockito",
  "React & frontend integration",
  "Git, Docker & CI/CD",
  "Deployment & observability",
]);
export const DSA_LEGACY = legacyGroup("dsa-saved", "Saved DSA Theory Checklist", [
  "Complexity & asymptotic analysis",
  "Arrays, hashing & two pointers",
  "Recursion & backtracking",
  "Binary search",
  "Linked lists",
  "Stacks & queues",
  "Trees & binary search trees",
  "Heaps & greedy algorithms",
  "Graphs, BFS & DFS",
  "Dynamic programming",
  "Tries & bit manipulation",
]);
