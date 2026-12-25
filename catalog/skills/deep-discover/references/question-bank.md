# Deep Discover — Principal Domain Question Bank

Select only the **3 to 5 highest-leverage questions per round** relevant to the product domain. Always present a concrete recommended default for each question.

---

## 1. Actors, AuthN, RBAC & Multi-Tenancy
- **Identity Model:** Does v1.0 require authenticated accounts (OAuth, session cookies, API keys), or is it strictly local-first, anonymous, or single-operator? *(Default: keep v1.0 local-first or single auth mechanism with least-privilege scopes.)*
- **Role & Permission Matrix:** What are all distinct roles (e.g., Anonymous, Member, Workspace Admin, Maintainer, Background Worker), and which mutations are explicitly denied for each role? *(Default: deny-by-default RBAC table checked server-side on every write.)*
- **Multi-Tenancy & Isolation Boundary:** Is data single-tenant or multi-tenant? How is isolation enforced across queries, caches, file storage, and background workers? *(Default: shared database with mandatory `tenant_id` on every scoped table, composite index prefix, and server-side query filter—never trust client-supplied `tenant_id`.)*
- **Mandatory Human Gates:** Which irreversible or high-blast-radius actions (production deploys, git pushes, billing charges, permanent deletes) must never execute autonomously? *(Default: explicit human approval required; never auto-execute.)*

## 2. Core Flows, State Machines & API Contracts
- **Entry & Terminal Outcome:** What is the exact starting trigger and verifiable terminal state of the primary user journey?
- **Lifecycle State Transitions:** Which domain entities follow a strict state machine (e.g., `draft -> verified -> approved -> released`), and which backwards or skipped transitions must fail? *(Default: explicit transition allowlist enforced before persistence.)*
- **API Versioning & Pagination:** Do external, mobile, or third-party clients consume this API? *(Default: versioned prefix `/v1/` for breaking changes, additive-only backward-compatible evolution, cursor-based pagination with hard max page size `<= 100` to prevent drift and unbounded memory.)*
- **Cancellation & Recovery:** Can a user safely abort midway without leaving partial files, orphan rows, or broken configs? *(Default: validate inputs upfront, support `--dry-run` for CLIs, wrap multi-row DB writes in transactions.)*

## 3. Data Invariants, Idempotency & Concurrency
- **Uniqueness Rules:** Which identifiers must be globally unique vs. unique within a parent scope? *(Default: enforce at storage layer via `UNIQUE` constraints or canonical whitelisted IDs.)*
- **Monetary & Quantitative Precision:** Does the system track currency, credits, or quotas? *(Default: store currency strictly as `BIGINT` minor units/cents with ISO-4217 3-letter currency codes—never `FLOAT` or `DOUBLE`; enforce non-negative `CHECK` constraints.)*
- **Idempotency:** What happens if a client retries a mutation, a webhook fires twice, or a CLI command runs twice in the same repo? *(Default: require scoped `idempotency_key` on write endpoints and idempotent sentinel-delimited merges on local files.)*
- **Concurrency Collisions:** How should simultaneous writes to the same entity or file resolve? *(Default: optimistic concurrency `version` column or transactional row locking with deterministic `409 Conflict` / clear error recovery.)*

## 4. Background Jobs, Webhooks & Async Failures
- **Async Execution Boundaries:** Which side effects (emails, payment webhooks, exports, indexing) must run asynchronously outside the HTTP request lifecycle? *(Default: persist durable job/outbox record inside the business transaction; never fire-and-forget critical writes.)*
- **Retry & Dead-Letter Policy:** How many retries and what exponential backoff ceiling apply to transient failures, and how are permanently failed jobs inspected or replayed? *(Default: bounded retries with jittered exponential backoff for idempotent handlers, then move to dead-letter queue with operator visibility.)*
- **Inbound Webhook Verification:** If receiving third-party webhooks, how are authenticity and replay attacks prevented? *(Default: verify HMAC signature in constant time, enforce `<= 5 minute` timestamp window, and deduplicate by provider event ID.)*

## 5. Offline Behavior, Abuse Limits & Malformed Inputs
- **Offline / Air-Gapped & LAN Operation:** Must the app or tool work offline or over a local LAN (`http://192.168.x.x` without HTTPS)? Does it depend on local printers/scanners (`@media print`, thermal paper widths) or secure-context browser APIs? *(Default: avoid secure-context-only APIs like `crypto.randomUUID()` when LAN HTTP access is required, and lock print/offline behavior explicitly.)*
- **Rate Limiting, Quotas & Payload Caps:** Which endpoints or commands are exposed to untrusted input (auth, search, uploads, webhooks), and what rate/size caps apply? *(Default: per-IP and per-account rate limits, strict JSON body/upload byte ceilings, and explicit `429 Too Many Requests` responses.)*
- **Corrupt User Configs & Untrusted Paths:** What happens when existing JSON/TOML/YAML is malformed or user input contains `../`, `/`, or `\`? *(Default: reject traversal against a strict regex allowlist; never overwrite malformed user configs—emit a `.suggested` preview file with parse hints.)*
- **Partial Failures & Timeouts:** What timeout ceilings, bounded retries (idempotent reads only), and fallback UI states apply when dependencies fail? *(Default: explicit Loading, Empty, and Error states with actionable recovery.)*
- **Performance & Size Budgets:** What are the measurable v1.0 latency, bundle-size, or cold-start ceilings? *(Default: lock concrete numeric targets in `02-prd.md`.)*

## 6. Security, PII Retention & Supply Chain Hygiene
- **Secret Exclusion Boundaries:** Which files or environment keys (`.env`, `.env.*`, `*.pem`, `*.key`) must be blocked from agent reads, logs, and build outputs? *(Default: `.gitignore` exclusions + agent secret-read deny rules + zero secret logging.)*
- **PII Retention & Deletion Semantics:** Which fields contain personally identifiable information (email, phone, IP, billing address), what is the retention period, and does deletion require hard delete or anonymization? *(Default: minimize collected PII, redact PII from logs, and define explicit hard-delete vs. anonymized-ledger retention rules.)*
- **Injection, SSRF & Rendering Surfaces:** Where does external input reach SQL, shell commands, outbound URL fetches, filesystem joins, or DOM rendering? *(Default: parameterized queries, allowlisted paths, no shell string interpolation, SSRF private-IP blocking on server fetches, and no `eval` or unsanitized HTML injection.)*

## 7. Locked Toolchain & Explicit v1.0 Non-Goals
- **Locked Stack & Exclusions:** Which runtime, package manager, frameworks, and hosting targets are locked—and which tools are explicitly forbidden?
- **Explicit v1.0 Non-Goals:** Which tempting features (hosted SaaS accounts, telemetry, plugin stores, unrequested frameworks) are deliberately excluded from v1.0? *(Default: document at least 3 concrete non-goals.)*
