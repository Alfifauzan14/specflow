# Security Audit — STRIDE-Lite & OWASP Verification Matrix

Use this stack-agnostic checklist during isolated `security-audit` runs (`context: fork`) to produce reproducible, realistic, evidence-backed findings in `docs/specflow/07-security-report.md`.

---

## 1. STRIDE-Lite Threat Matrix

| STRIDE Threat | Core Questions to Verify in Code | Primary Files to Inspect |
| :--- | :--- | :--- |
| **Spoofing** | Can unauthenticated callers forge identity, bypass session/JWT validation, or replay signed webhooks? | Auth middleware, session/cookie config, token/HMAC verifiers |
| **Tampering** | Can untrusted input traverse directories (`../`), mass-assign privileged fields, inject SQL/shell/HTML/prompts, or corrupt configs? | Route/CLI parsers, DTO/schema validators, file handlers, DB queries, DOM sinks |
| **Repudiation** | Are destructive, financial, or release actions gated behind explicit authorization and traceable audit logs without leaking secrets? | Admin/release handlers, CI deploy jobs, audit log writers |
| **Information Disclosure** | Can error handlers, SSRF fetches, logs, or unguarded queries expose `.env`, private keys, stack traces, internal metadata IPs, or cross-tenant rows (IDOR)? | Error boundaries, outbound HTTP clients, repository queries, `.gitignore`, agent rules |
| **Denial of Service** | Can unbounded queries, missing pagination/rate caps, oversized uploads, leaked timers/streams, or malformed JSON crash the runtime? | API endpoints, file upload/parser utilities, rate/body-size limits, cleanup hooks |
| **Elevation of Privilege** | Does CI run with minimal `permissions: contents: read` and pinned actions? Are RBAC/ownership checks enforced server-side on every write? | `.github/workflows/*.yml`, API controllers/policies, database RLS/RBAC guards |

---

## 2. Six-Domain OWASP & AI-Agent Engineering Checklist

1. **AuthN / AuthZ / IDOR & Mass Assignment:**
   - Every mutation verifies authenticated subject and resource/tenant ownership server-side.
   - Deny-by-default RBAC; never trust client-supplied role, `tenant_id`, `organization_id`, or `is_admin` flags.
   - Enforce explicit allowlisted input DTOs (reject mass assignment via raw `req.body` or unvalidated payload spreads).
   - Inbound webhooks verify HMAC signatures in constant time (`timingSafeEqual`) with a bounded timestamp window and event-ID deduplication.
2. **Input Validation, Path Traversal & SSRF:**
   - User-supplied file or resource identifiers validated against strict allowlists (`^[a-z0-9-]+$` or UUID/enum), rejecting `..`, `/`, `\`, and null bytes.
   - Resolved filesystem paths verified with `.startsWith(resolvedRoot + path.sep)` before read/write.
   - Any server-side outbound URL fetch enforces `https:` only, resolves DNS, blocks private/loopback/link-local/cloud-metadata IP ranges (`127.0.0.0/8`, `10.0.0.0/8`, `169.254.169.254`, `::1`, `fc00::/7`), and blocks unsafe cross-host redirects.
3. **Injection, Rendering & Prompt/Unicode Hygiene:**
   - Zero `eval()`, `new Function()`, unsanitized HTML injection (`dangerouslySetInnerHTML`, `v-html`, raw DOM strings), or shell string interpolation with untrusted input.
   - Parameterized SQL queries exclusively; zero string-interpolated `ORDER BY`, `LIMIT`, or `WHERE` fragments.
   - Every external `target="_blank"` anchor includes `rel="noopener noreferrer"`.
   - Audit agent rules, Markdown overrides, and untrusted prompt inputs for indirect prompt injection (attempts to bypass guardrails, read `.env`, or exfiltrate data) and Trojan Source invisible/bidirectional Unicode (`U+202A–U+202E`, `U+2066–U+2069`, zero-width characters).
4. **Secret / `.env` Leakage & Agent Guardrails:**
   - `.gitignore` excludes `.env`, `.env.*`, `*.pem`, `*.key`, and local credential stores.
   - Agent guardrail files (when configured, e.g. `.claude/settings.json`, `.codex/config.toml`) restrict secret file reads and unsafe full-access sandboxes.
   - Logs, telemetry, and client error payloads redact credentials, bearer tokens, session cookies, PII, and internal stack traces.
5. **Config & Error Safety:**
   - Malformed JSON/TOML/YAML configs fail cleanly without clobbering existing user files.
   - Zero unhandled promise rejections or uncaught exceptions at server, worker, or CLI entry points.
6. **Production Dependencies, Compatibility & CI Supply Chain:**
   - **Prod vs. Dev Separation:** Run production-scoped audits first (`npm audit --omit=dev`, `composer audit --no-dev`, runtime-only `pip-audit`). Only exploitable production-reachable vulnerabilities block release (`GATE: OPEN`). Advisories isolated strictly to `devDependencies` (local build/lint/test tools not deployed to runtime) are recorded separately as `Low`/`Medium` unless they threaten CI execution or published artifacts.
   - **Compatibility Gate Before Recommending Upgrades:** Never propose a breaking major-version upgrade (e.g., Next.js, React, Zod, Tailwind, or ORM major bumps) without first verifying runtime engine constraints (`engines.node`, PHP/Python version), peer dependencies, and breaking API changes. Prefer safe minor/patch updates or scoped lockfile overrides; if a major upgrade is truly required, provide a concrete migration plan rather than a blind version bump.
   - **CI & Packaging Hygiene:** Verify package/artifact builds exclude tests, secrets, and scratch files; CI workflows enforce minimal `permissions: contents: read`, pin third-party actions to immutable commit SHAs, and never expose secrets to untrusted fork `pull_request_target` runs.
   - **HTTP / Edge Security Headers (Web/API):** Verify `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY` (or CSP `frame-ancestors`), `Referrer-Policy`, and `Permissions-Policy`.

---

## 3. Severity Rubric & Finding Template

| Severity | Release Impact | Criteria |
| :--- | :--- | :--- |
| **Critical** | **BLOCKS (`GATE: OPEN`)** | Exploitable production RCE, arbitrary file write, credential/secret leak, SSRF to cloud metadata, or auth bypass. |
| **High** | **BLOCKS (`GATE: OPEN`)** | Production path traversal, XSS/SQLi, mass assignment to privileged role, IDOR, prompt injection bypassing guardrails, or exploitable production dependency CVE. |
| **Medium** | Non-blocking (fix soon) | Defense-in-depth weakness, missing security header, mutable CI action tag, bounded validation gap, or CI-affecting `devDependencies` advisory. |
| **Low** | Advisory | Local-only `devDependencies` advisory with no runtime reachability, minor hardening, or hygiene improvement. |

### Mandatory Finding Format

```markdown
### SEC-001 — <Short Title>
- **Severity:** High
- **Scope:** Production Runtime (or Dev Tooling Only)
- **STRIDE:** Tampering
- **Location:** `src/storage/files.ts:48`
- **Root Cause:** <Concrete explanation of how untrusted input triggers the flaw>
- **Compatibility Check:** <Engine/peer impact when touching dependencies, or "N/A (source patch)">
- **Concrete Patch:**
  ```diff
  - const target = path.join(baseDir, input);
  + if (!/^[a-z0-9-]+$/.test(input)) throw new Error('Invalid identifier');
  + const target = path.resolve(baseDir, input);
  ```
```
