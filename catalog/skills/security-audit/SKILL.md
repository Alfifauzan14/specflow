---
name: security-audit
description: Performs an isolated STRIDE-lite security audit of the codebase, configurations, and data schemas with production-scoped dependency triage and upgrade compatibility checks, recording severity-ranked findings with exact file:line references and concrete patches in docs/specflow/07-security-report.md. Do not use for implementing new product features, styling UI components, or auto-pushing fixes without maintainer review.
context: fork
---

# 06 — Security Audit (Isolated Fork)

Execute an objective, isolated (`context: fork`) STRIDE-lite security audit of the repository and write an evidence-backed report to `docs/specflow/07-security-report.md`.

## Anti-Slop Engineering Principles

- **C-1 Intentionality:** Audit real attack surfaces present in the codebase—never pad reports with generic theoretical boilerplate or false-alarm tooling noise unrelated to the stack.
- **C-2 Functional Completeness:** Cover AuthN/AuthZ/IDOR, input validation, injection/traversal/SSRF vectors, secret/.env leakage, error/config safety, and realistic production dependency & CI hygiene.
- **C-3 Content-Driven Composition:** Tailor checks strictly to the project's actual locked architecture (web app, REST/GraphQL API, mobile app, database DDL, CLI, or CI workflows).
- **C-4 Resilience:** Verify malformed config handling, error-message sanitization, and least-privilege defaults under hostile input.
- **C-5 Evidence Over Claims:** Every single finding MUST cite exact `file:line`, concrete exploit/failure mechanics, severity, and a compatibility-checked actionable patch—zero hand-waving.

## Overrides & Progressive Disclosure

1. Check for an optional repository override file at `.specflow/overrides/security-audit.md` and apply its Purpose Gate scope notes without relaxing Hard Gates.
2. Read `references/owasp-stride.md` before beginning the audit to apply the STRIDE-lite threat matrix, six-domain OWASP checklist, production-vs-dev dependency rubric, and finding template consistently.

## Hard Gates vs. Purpose Gates

### Hard Gates (Non-Negotiable — Block Completion)
1. **Isolated Review Context (`context: fork`):** Audit independently without rationalizing earlier coding choices.
2. **Exact Evidence + Concrete Patch on Every Finding:** Every reported vulnerability MUST include:
   - Exact `file:line` location
   - Severity rating (`Critical`, `High`, `Medium`, or `Low`)
   - Concrete root cause / exploit path
   - Concrete code patch or config diff that resolves it
3. **Mandatory Six-Domain Sweep:** Inspect all six domains from `references/owasp-stride.md`: (1) AuthN/AuthZ/IDOR & Mass Assignment, (2) Input Validation, Path Traversal & SSRF, (3) Injection, Rendering & Prompt/Unicode Hygiene, (4) Secret / `.env` Leakage & Agent Guardrails, (5) Error Handling & Config Safety, (6) Production Dependencies, Lockfile & CI Permissions.
4. **Realistic Dependency Audit & Compatibility Gate:**
   - Run **production-scoped** dependency audits first (e.g., `npm audit --omit=dev`, `composer audit --no-dev`, runtime-only `pip-audit`) so local-only `devDependencies` (linters, test runners, build tooling) do not trigger false release blockers. Classify pure dev-tooling advisories separately as `Low`/`Medium` unless they compromise CI or supply-chain artifacts.
   - Before recommending any major-version dependency upgrade as a patch, verify engine/runtime and peer-dependency compatibility (`engines`, framework version, breaking API changes) and either propose a safe non-breaking minor/override fix or attach an explicit migration plan.
5. **Release-Gate Integrity:** Declare `GATE: OPEN` if any unresolved production-reachable `Critical` or `High` finding exists. Declare `GATE: PASS` only when production `Critical = 0` and `High = 0`.
6. **Secret Safety:** Never read, print, or commit real contents of `.env`, `.env.*`, `*.pem`, or `*.key` files—audit only gitignore, settings deny rules, and source references.

### Purpose Gates (Tunable via `.specflow/overrides/security-audit.md`)
- Document `Medium` and `Low` hardening suggestions (including `devDependencies` advisories) cleanly without blocking releases unless overridden to strict enterprise policy.

## Audit Execution Protocol

1. Inspect `docs/specflow/03-architecture.md`, `05-db-schema.md` (if present), CI workflows, package manifests/lockfiles, and all runtime source files.
2. Walk every STRIDE-lite threat vector in `references/owasp-stride.md` and record concrete verified controls alongside any discovered flaws.
3. Run the stack's production-only dependency audit command (e.g., `npm audit --omit=dev`) and separate runtime findings from dev-tooling advisories.
4. Write `docs/specflow/07-security-report.md` using the required structure below.

## Required Output Artifact (`docs/specflow/07-security-report.md`)

1. **Executive Summary** (counts by `Critical / High / Medium / Low`, prod vs. dev dependency summary, and Release Gate status)
2. **STRIDE-Lite Findings Register** (ID, STRIDE Category, Severity, `file:line`, Root Cause, Compatibility-Checked Patch)
3. **Verified Security Controls** (table of audited controls with exact `file:line` evidence)
4. **Remediation Checklist**

## Semi-Automatic Handoff

Report exact finding counts (`Critical / High / Medium / Low`, separating production runtime vs. dev-only advisories), confirm the saved artifact path (`docs/specflow/07-security-report.md`), and end with the deterministic Finish Gate and exact next command:

```text
GATE: PASS
```
*(Or `GATE: OPEN (<count and IDs of unresolved production Critical/High findings>)` when release-blocking flaws remain.)*

Next command:
- If `GATE: OPEN`: remediate findings via `/build-slice`, then re-run `/security-audit`
- If `GATE: PASS`: `/verify-qa` | `$verify-qa` | `@verify-qa`
