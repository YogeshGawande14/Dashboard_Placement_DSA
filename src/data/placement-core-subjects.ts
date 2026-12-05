export interface CoreChecklistItem {
  id: string;
  title: string;
  notes: string;
  done: boolean;
}

export interface CoreTopicGroup {
  id: string;
  title: string;
  topics: CoreChecklistItem[];
}

export interface CoreSubject {
  id: string;
  title: string;
  groups: CoreTopicGroup[];
}

function makeGroup(id: string, title: string, topics: string[]): CoreTopicGroup {
  return {
    id,
    title,
    topics: topics.map((topic, index) => ({
      id: `${id}-${index + 1}`,
      title: topic,
      notes: "",
      done: false,
    })),
  };
}

export const DEFAULT_CORE_SUBJECTS: CoreSubject[] = [
  {
    id: "dbms",
    title: "DBMS",
    groups: [
      makeGroup("dbms-er-relational", "ER Model & Relational Algebra", [
        "Entity-Relationship diagrams",
        "Keys: Candidate, Primary, Foreign, Super, and Unique",
        "Relational algebra basics",
        "Tuple and domain relational calculus",
      ]),
      makeGroup("dbms-normalization", "Normalization & Functional Dependencies", [
        "Functional dependencies",
        "Armstrong's axioms",
        "Closure of attributes",
        "First Normal Form (1NF)",
        "Second Normal Form (2NF)",
        "Third Normal Form (3NF)",
        "Boyce-Codd Normal Form (BCNF)",
        "Lossless join and dependency preservation",
      ]),
      makeGroup("dbms-transactions", "Transactions & Concurrency Control", [
        "ACID properties",
        "Transaction states",
        "Schedules: serial, conflict-serializable, and view-serializable",
        "Isolation levels",
        "Dirty, non-repeatable, and phantom reads",
        "Two-phase locking (2PL)",
        "Deadlocks",
        "Multi-version concurrency control (MVCC)",
      ]),
      makeGroup("dbms-indexing", "Indexing, Storage & Query Processing", [
        "File organization",
        "Dense vs sparse index",
        "B-Tree and B+ Tree indexing",
        "Hashing vs tree index",
        "Query execution and optimization basics",
        "Recovery and log-based (WAL) protocols",
      ]),
    ],
  },
  {
    id: "computer-networks",
    title: "Computer Networks",
    groups: [
      makeGroup("networks-layered-architecture", "Layered Architecture", [
        "OSI 7-layer model vs TCP/IP model",
        "Encapsulation and de-encapsulation",
        "Protocol data units per layer",
      ]),
      makeGroup("networks-physical-link-lan", "Physical, Data Link & LAN", [
        "Transmission media and modes",
        "Framing",
        "Error detection and correction: CRC, checksum, and parity",
        "Sliding window: Stop-and-Wait, Go-Back-N, and Selective Repeat",
        "MAC addressing",
        "Ethernet",
        "Switches vs hubs vs bridges",
        "ARP and RARP",
      ]),
      makeGroup("networks-routing", "Network Layer & Routing", [
        "IPv4 header and subnetting/CIDR",
        "IPv6 overview",
        "NAT/PAT",
        "ICMP",
        "Distance Vector vs Link State routing, OSPF, and BGP",
      ]),
      makeGroup("networks-transport-application", "Transport & Application Layers", [
        "TCP vs UDP",
        "TCP 3-way handshake and connection teardown",
        "Flow and congestion control: slow start, congestion avoidance, fast retransmit, and recovery",
        "Reliability and retransmission",
        "DNS and DHCP",
        "HTTP/HTTPS and TLS handshake",
        "SMTP, FTP, and SSH basics",
      ]),
    ],
  },
  {
    id: "operating-systems",
    title: "Operating Systems",
    groups: [
      makeGroup("os-processes-threads", "Processes & Threads", [
        "Process states and PCB",
        "Context switching",
        "User vs kernel threads",
        "Multithreading models",
        "IPC: pipes, shared memory, and message queues",
      ]),
      makeGroup("os-cpu-scheduling", "CPU Scheduling", [
        "FCFS",
        "SJF/SRTF",
        "Priority scheduling: preemptive vs non-preemptive",
        "Round Robin",
        "Multilevel and multilevel feedback queues",
        "Turnaround, waiting, and response time metrics",
      ]),
      makeGroup("os-synchronization-deadlocks", "Synchronization & Deadlocks", [
        "Critical section problem",
        "Race conditions",
        "Mutex locks",
        "Semaphores: binary and counting",
        "Monitors",
        "Producer-Consumer, Readers-Writers, and Dining Philosophers",
        "Coffman's four deadlock conditions",
        "Deadlock prevention, avoidance (Banker's algorithm), detection, and recovery",
      ]),
      makeGroup("os-memory-storage", "Memory Management & Storage", [
        "Contiguous vs non-contiguous allocation",
        "Internal and external fragmentation",
        "Paging and page tables (TLB)",
        "Segmentation",
        "Virtual memory and demand paging",
        "Page replacement: FIFO, LRU, and Optimal",
        "Thrashing",
        "Disk scheduling: FCFS, SSTF, SCAN, C-SCAN, LOOK, and C-LOOK",
      ]),
    ],
  },
  {
    id: "oop-system-design",
    title: "OOP & System Design",
    groups: [
      makeGroup("oop-design-principles", "OOP & Design Principles", [
        "Encapsulation",
        "Abstraction",
        "Inheritance",
        "Polymorphism: compile-time vs runtime",
        "Composition vs inheritance",
        "SOLID principles",
        "Design patterns: Singleton, Factory, Builder, Strategy, and Observer",
      ]),
      makeGroup("system-api-design", "System & API Design Basics", [
        "Client-server and microservices basics",
        "RESTful API design",
        "Idempotency",
        "Caching: Cache-Aside, Write-Through, Write-Back, TTL, and eviction",
        "Rate limiting",
        "Load balancing",
        "Message queues and pub/sub",
        "CAP theorem and consistency models",
      ]),
    ],
  },
];