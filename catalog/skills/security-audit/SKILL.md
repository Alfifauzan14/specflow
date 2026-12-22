---
name: security-audit
description: Performs an isolated security audit of the codebase, configurations, and data schemas, recording severity-ranked findings and concrete remediations in docs/specflow/07-security-report.md. Do not use for building new product features, styling UI components, or auto-committing fixes without maintainer review.
context: fork
---

# 06 — Security Audit

Execute an objective, isolated (`context: fork`) security review of the repository and write a severity-ranked report to `docs/specflow/07-security-report.md`.

## Audit Coverage Domains

Inspect source files, configuration files, scripts, CI workflows, and `docs/specflow/05-db-schema.md` (when present) across six threat domains:

1. **Authentication, Authorization & RBAC:**
   - Missing permission checks, broken object-level authorization (IDOR), privilege escalation, weak session/token boundaries.
2. **Input Validation & Injection Vectors:**
   - Path traversal (`..`, `/`, `\`, symlink escapes) in CLI commands or file writers.
   - Command injection (`exec`, unsanitized shell interpolation), SQL injection, XSS / `dangerouslySetInnerHTML`, `eval` / dynamic code execution, prototype pollution.
3. **Secret Leakage & Agent Guardrails:**
   - Hardcoded secrets, tokens, private keys, or tracked `.env` files.
   - Confirm `.claude/settings.json` denies `Read(.env)`, `Read(.env.*)`, `Read(**/*.pem)`, and `Read(**/*.key)` when Claude Code guardrails are enabled.
   - Confirm local CLIs execute zero unexpected runtime network calls or telemetry.
4. **Error Handling & Non-Destructive File Safety:**
   - Unhandled promise rejections, destructive overwrites on malformed JSON/TOML configs, sensitive path/secret leakage in error output.
5. **Supply Chain & CI Hygiene:**
   - Minimal dependency footprint, committed lockfiles, least-privilege GitHub Actions `permissions`, safe static edge headers (`X-Content-Type-Options`, `X-Frame-Options`, `Referrer-Policy`).
6. **Release & Destructive Action Controls:**
   - Verify release skills/workflows require manual invocation (`disable-model-invocation: true`) and forbid `git push --force` or silent publishing.

## Severity Classification

Assign every finding one strict severity level:
- **Critical (Release Blocker):** Exploitable RCE, secret leak, auth bypass, or arbitrary file write/overwrite.
- **High (Release Blocker):** Path traversal, XSS, authorization flaw, or unsafe silent config clobbering.
- **Medium:** Defense-in-depth weakness, missing security header, or narrow-scope validation gap.
- **Low / Info:** Hardening suggestions and maintainability hygiene.

## Required Output Structure (`docs/specflow/07-security-report.md`)

1. **Executive Summary** (counts by Critical / High / Medium / Low + Release Gate status: `PASS` or `BLOCKED`)
2. **Findings Register** (ID, Severity, File & Line Reference, Root Cause, Concrete Remediation)
3. **Verified Security Controls** (controls inspected and confirmed compliant)
4. **Remediation Checklist**

## Semi-Automatic Handoff

After writing `docs/specflow/07-security-report.md`:
1. Report exact finding counts (`Critical / High / Medium / Low`) and state clearly whether the security release gate is `PASS` or `BLOCKED`.
2. Confirm the exact saved artifact path: `docs/specflow/07-security-report.md`.
3. Prompt the user with the exact next command in the pipeline:
   - If any Critical or High finding exists: remediate via `/build-slice`, then re-run `/security-audit`.
   - If zero Critical or High findings remain: `/verify-qa` (`$verify-qa` / `@verify-qa`).
