# Deep Discover — Principal Domain Question Bank

Select only the **3 to 5 highest-leverage questions per round** relevant to the product domain. Always present a concrete recommended default for each question.

---

## 1. Actors, AuthN & RBAC Boundaries
- **Identity Model:** Does v1.0 require authenticated accounts (OAuth, session cookies, API keys), or is it strictly local-first, anonymous, or single-operator? *(Default: keep v1.0 local-first or single auth mechanism with least-privilege scopes.)*
- **Role & Permission Matrix:** What are all distinct roles (e.g., Anonymous, Member, Workspace Admin, Maintainer, Background Worker), and which mutations are explicitly denied for each role? *(Default: deny-by-default RBAC table checked server-side on every write.)*
- **Ownership & Tenant Isolation:** How is resource ownership enforced (row-level tenant key, workspace boundary, OS directory containment)? *(Default: scope every query and file path strictly to the verified owner/root.)*
- **Mandatory Human Gates:** Which irreversible or high-blast-radius actions (production deploys, git pushes, billing charges, permanent deletes) must never execute autonomously? *(Default: explicit human approval required; never auto-execute.)*

## 2. Core Flows & Domain State Machines
- **Entry & Terminal Outcome:** What is the exact starting trigger and verifiable terminal state of the primary user journey?
- **Lifecycle State Transitions:** Which domain entities follow a strict state machine (e.g., `draft -> verified -> approved -> released`), and which backwards or skipped transitions must fail? *(Default: explicit transition allowlist enforced before persistence.)*
- **Cancellation & Recovery:** Can a user safely abort midway without leaving partial files, orphan rows, or broken configs? *(Default: validate inputs upfront, support `--dry-run` for CLIs, wrap multi-row DB writes in transactions.)*

## 3. Data Invariants, Idempotency & Concurrency
- **Uniqueness Rules:** Which identifiers must be globally unique vs. unique within a parent scope? *(Default: enforce at storage layer via `UNIQUE` constraints or canonical whitelisted IDs.)*
- **Monetary & Quantitative Precision:** Does the system track currency, credits, or quotas? *(Default: store currency strictly as `BIGINT` minor units/cents with ISO-4217 3-letter currency codes—never `FLOAT` or `DOUBLE`; enforce non-negative `CHECK` constraints.)*
- **Idempotency:** What happens if a client retries a mutation, a webhook fires twice, or a CLI command runs twice in the same repo? *(Default: require scoped `idempotency_key` on write endpoints and idempotent sentinel-delimited merges on local files.)*
- **Concurrency Collisions:** How should simultaneous writes to the same entity or file resolve? *(Default: optimistic concurrency `version` column or transactional locking with deterministic `409 Conflict` / clear error recovery.)*

## 4. Offline Behavior, Failure Modes & Malformed Inputs
- **Offline / Air-Gapped Operation:** Must the tool or client work with zero runtime network connectivity? *(Default for local CLIs: zero runtime network calls; bundle all templates/skills at build time.)*
- **Corrupt User Configs & Untrusted Paths:** What happens when existing JSON/TOML/YAML is malformed or user input contains `../`, `/`, or `\`? *(Default: reject traversal against a strict regex allowlist; never overwrite malformed user configs—emit a `.suggested` preview file with parse hints.)*
- **Partial Failures & Timeouts:** What timeout ceilings, bounded retries (idempotent reads only), and fallback UI states apply when dependencies fail? *(Default: explicit Loading, Empty, and Error states with actionable recovery.)*
- **Performance & Size Budgets:** What are the measurable v1.0 latency, bundle-size, or cold-start ceilings? *(Default: lock concrete numeric targets in `02-prd.md`.)*

## 5. Security, Secrets & Supply Chain Hygiene
- **Secret Exclusion Boundaries:** Which files or environment keys (`.env`, `.env.*`, `*.pem`, `*.key`) must be blocked from agent reads, logs, and build outputs? *(Default: opt-in `.claude/settings.json` deny rules + `.gitignore` + zero secret logging.)*
- **Injection & Rendering Surfaces:** Where does external input reach SQL, shell commands, filesystem joins, or DOM rendering? *(Default: parameterized queries, allowlisted paths, no shell string interpolation, no `eval` or unsanitized HTML injection.)*

## 6. Locked Toolchain & Explicit v1.0 Non-Goals
- **Locked Stack & Exclusions:** Which runtime, package manager, frameworks, and hosting targets are locked—and which tools are explicitly forbidden?
- **Explicit v1.0 Non-Goals:** Which tempting features (hosted SaaS accounts, telemetry, plugin stores, unrequested frameworks) are deliberately excluded from v1.0? *(Default: document at least 3 concrete non-goals.)*
