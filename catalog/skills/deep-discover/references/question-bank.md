# Deep Discover — Domain Question Bank

Select only the **3 to 5 highest-leverage questions per round** that match the user's product domain. Always propose a concrete recommended default for each question.

---

## 1. Authentication & Role-Based Access Control (Auth & Roles)
- **Authentication Model:** Does v1.0 require user authentication (session cookies, OAuth, API tokens), or is it local-first / anonymous / single-user? *(Default: keep v1.0 local-first or single-auth method with least-privilege scopes.)*
- **Role Matrix:** What are the exact actors (e.g., Guest, Member, Workspace Admin, Maintainer, Automated Worker), and which actions are forbidden for each role? *(Default: explicit deny-by-default RBAC table.)*
- **Resource Ownership & Isolation:** How is tenant or workspace isolation enforced on every read and write (row-level tenant key, OS directory boundary, repository scope)? *(Default: enforce ownership check on every mutation and sensitive read.)*
- **Human Approval Gates:** Which high-impact operations (releases, billing mutations, destructive deletes, secret config changes) require explicit human confirmation? *(Default: mandatory manual confirmation; never auto-execute.)*

## 2. Data Integrity & Domain Invariants
- **Uniqueness & Keys:** Which business identifiers must be globally unique versus unique within a parent scope? *(Default: enforce uniqueness with database `UNIQUE` constraints or deterministic canonical IDs.)*
- **Monetary & Numeric Precision:** Does the system handle currency, balances, quotas, or counters? *(Default: store currency strictly as integer minor units/cents plus ISO-4217 currency code; add non-negative `CHECK` constraints.)*
- **State Machine Transitions:** Which entities move through strict lifecycle states (e.g., `draft -> review -> published -> archived`), and which illegal transitions must be rejected? *(Default: explicit allowed-transition table validated before persistence.)*
- **Auditability & Retention:** Must deletions be soft-deleted, archived, or logged in an immutable audit trail? *(Default: soft-delete user business records; retain security/mutation audit timestamps in UTC.)*

## 3. Idempotency & Concurrency
- **Duplicate Submissions:** What happens when a user double-clicks, a webhook retries, or a CLI command is re-run on an already-initialized workspace? *(Default: make commands and write endpoints idempotent via `idempotency_key` or sentinel-delimited safe merges.)*
- **Concurrent Edits:** How should conflicting concurrent writes to the same record or file be resolved? *(Default: optimistic locking with `version` column or atomic temp-file swap + conflict error.)*
- **Partial Execution Recovery:** If step 3 of a 5-step operation fails midway, how does the system leave user state clean? *(Default: wrap DB mutations in transactions; validate inputs before writing files and support `--dry-run`.)*

## 4. Offline, Network & Failure Modes
- **Offline / Air-Gapped Operation:** Must the tool or app work with zero runtime network access? *(Default for CLIs and local tooling: zero runtime network calls; bundle all static templates/catalogs at build time.)*
- **Malformed Existing Files & Untrusted Input:** How should the system behave when encountering corrupt JSON/TOML/Markdown, missing permissions, or path-traversal strings (`../`)? *(Default: never crash destructively or overwrite corrupt files; reject traversal inputs via strict allowlists and emit a `.suggested` preview file.)*
- **Upstream Timeouts & Rate Limits:** If external APIs are used, what are the timeout budgets, retry limits, and degraded fallback UI states? *(Default: bounded timeouts, exponential backoff on idempotent reads only, explicit error states with retry CTA.)*
- **Performance & Scale Ceilings:** What are the target cold-start times, bundle size limits, or dataset sizes for v1.0? *(Default: explicit measurable thresholds documented in `02-prd.md`.)*

## 5. Security & Secret Hygiene
- **Secret Boundaries:** Which files or variables (`.env`, `.env.*`, `*.pem`, `*.key`, credentials) must be strictly excluded from agent reads, logs, and build bundles? *(Default: explicit deny rules in `.claude/settings.json`, `.gitignore`, and zero secret logging.)*
- **Injection & XSS Surfaces:** Where does external input touch shell commands, SQL, file paths, or HTML/Markdown rendering? *(Default: parameterized queries, allowlisted paths, no shell string interpolation, no `eval` or unsafe HTML injection.)*

## 6. Locked Stack & Explicit Non-Goals
- **Toolchain & Hosting Constraints:** Which languages, runtimes, package managers, frameworks, and hosting surfaces are locked—and which technologies are explicitly banned? *(Default: minimal, boring, well-supported stack matching team constraints.)*
- **v1.0 Non-Goals:** Which enticing features (multi-tenant SaaS backend, telemetry, plugin marketplace, premature microservices) are deliberately excluded from v1.0? *(Default: list at least 3 concrete non-goals in `01-discovery.md`.)*
