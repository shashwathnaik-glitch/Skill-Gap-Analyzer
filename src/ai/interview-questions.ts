export interface InterviewQuestion {
  question: string;
  context: string;
  prepTip: string;
}

interface SkillBankEntry {
  question: string;
  prepTip: string;
}

const SKILL_QUESTION_BANK: Record<string, SkillBankEntry> = {
  JavaScript: {
    question:
      "Explain how the JavaScript event loop, microtasks, and closures work together when handling asynchronous code.",
    prepTip:
      "Trace a Promise vs. setTimeout execution order example step by step, and explain how closures preserve lexical scope across async callbacks.",
  },
  TypeScript: {
    question:
      "How do you use discriminated unions, generics, and type narrowing to model complex API responses safely in TypeScript?",
    prepTip:
      "Walk through a real example using a `status` literal tag or `unknown` with a type guard rather than falling back to `any`.",
  },
  React: {
    question:
      "How do you decide between local state, context, and derived values in React, and how do you prevent unnecessary re-renders?",
    prepTip:
      "Explain lifting state vs. colocation, when `useMemo`/`useCallback` actually help, and how React keys affect component identity.",
  },
  "Node.js": {
    question:
      "How does Node.js handle concurrent I/O on a single thread, and what happens if CPU-heavy work blocks the event loop?",
    prepTip:
      "Discuss non-blocking libuv I/O, backpressure in streams, and offloading CPU-bound tasks to worker threads or background queues.",
  },
  SQL: {
    question:
      "How would you diagnose and optimize a slow SQL query involving multiple joins and filtering on a large table?",
    prepTip:
      "Mention inspecting `EXPLAIN` plans, choosing composite indexes carefully, avoiding N+1 queries, and understanding join types.",
  },
  Git: {
    question:
      "When would you use `git rebase` versus `git merge`, and how do you safely recover from a bad commit or merge conflict?",
    prepTip:
      "Explain keeping feature branches clean without rewriting shared history, and mention `git reflog` or `git revert` for safe rollbacks.",
  },
  Docker: {
    question:
      "How do you structure a multi-stage Dockerfile to keep production images small, secure, and fast to rebuild?",
    prepTip:
      "Highlight layer caching order (dependencies before source copy), minimal base images, and running as a non-root user.",
  },
  AWS: {
    question:
      "How would you design a resilient, least-privilege web backend on AWS, including secrets management and traffic spikes?",
    prepTip:
      "Cover IAM least-privilege roles, VPC/security group boundaries, managed services (e.g., ECS/Lambda, RDS/S3), and autoscaling.",
  },
  Python: {
    question:
      "How do you manage Python virtual environments, dependencies, and performance bottlenecks in data or backend services?",
    prepTip:
      "Contrast generators vs. lists for memory efficiency, explain the GIL's impact on CPU vs. I/O workloads, and mention typing/linting.",
  },
  "REST API": {
    question:
      "What conventions do you follow for REST API versioning, idempotency, pagination, and consistent error responses?",
    prepTip:
      "Discuss proper HTTP status codes, cursor vs. offset pagination trade-offs, idempotency keys for retries, and input validation.",
  },
  MongoDB: {
    question:
      "How do you decide between embedding documents and referencing collections in MongoDB, and how do you design indexes for your queries?",
    prepTip:
      "Tie schema design to read/write access patterns, document size limits, and compound index field order (equality, sort, range).",
  },
  Redis: {
    question:
      "What caching strategies and eviction policies do you use with Redis, and how do you handle cache invalidation or stampedes?",
    prepTip:
      "Explain cache-aside vs. write-through, TTL jitter, and using Redis data structures like sorted sets or hashes beyond simple strings.",
  },
  GraphQL: {
    question:
      "How do you prevent the N+1 query problem and protect a GraphQL API from deeply nested or expensive queries?",
    prepTip:
      "Mention DataLoader batching/caching per request, query depth/complexity limiting, and clear schema error modeling.",
  },
  Kubernetes: {
    question:
      "How do liveness and readiness probes, resource requests/limits, and rolling deployments work together in Kubernetes?",
    prepTip:
      "Explain the difference between restarting an unhealthy pod vs. removing it from service traffic, and how HPA uses resource requests.",
  },
  "CI/CD": {
    question:
      "How would you design a CI/CD pipeline that catches regressions early while keeping deployment times fast and rollbacks safe?",
    prepTip:
      "Describe parallelizing lint/unit/integration stages, caching dependencies, gating merges, and using automated rollback or canary checks.",
  },
};

const NORMALIZED_BANK = new Map<string, SkillBankEntry>(
  Object.entries(SKILL_QUESTION_BANK).map(([key, value]) => [key.toLowerCase(), value])
);

function statusPriority(status: string): number {
  if (status === "MISSING" || status === "CRITICAL_GAP") return 0;
  if (status === "PARTIAL_GAP") return 1;
  return 2;
}

export function buildInterviewQuestions(
  roleTitle: string,
  gaps: Array<{ skillName: string; status: string; required: boolean }>
): Array<{ question: string; context: string; prepTip: string }> {
  const prioritizedGaps = [...gaps]
    .filter((g) => g.status !== "STRONG")
    .sort((a, b) => {
      if (a.required !== b.required) return a.required ? -1 : 1;
      return statusPriority(a.status) - statusPriority(b.status);
    })
    .slice(0, 3);

  const gapQuestions: InterviewQuestion[] = prioritizedGaps.map((gap) => {
    const bankEntry = NORMALIZED_BANK.get(gap.skillName.trim().toLowerCase());
    const requirementLabel = gap.required ? "required" : "nice-to-have";
    const context = `${gap.skillName} is a ${requirementLabel} skill for ${roleTitle} and is currently a gap in your profile.`;

    if (bankEntry) {
      return {
        question: bankEntry.question,
        context,
        prepTip: bankEntry.prepTip,
      };
    }

    return {
      question: `Tell me about a time you would apply ${gap.skillName} in a ${roleTitle} project. How would you approach learning it fast?`,
      context,
      prepTip: `Review the core fundamentals of ${gap.skillName}, build a small hands-on example tied to ${roleTitle}, and explain how your existing skills transfer.`,
    };
  });

  const generalQuestions: InterviewQuestion[] = [
    {
      question: "Walk me through the project you are most proud of and the trade-offs you made.",
      context: `Core behavioral and technical depth question for ${roleTitle}.`,
      prepTip:
        "Use the STAR format (Situation, Task, Action, Result) and quantify your impact with concrete metrics such as latency, reliability, or user adoption.",
    },
    {
      question: `Why are you a fit for ${roleTitle} despite the gaps above?`,
      context: `Evaluates self-awareness, transferable strengths, and readiness to grow into ${roleTitle}.`,
      prepTip:
        "Lead with your strongest matching skills and relevant projects, then outline a concrete 30/60/90-day learning plan to close the remaining gaps.",
    },
  ];

  return [...gapQuestions, ...generalQuestions].slice(0, 5);
}
