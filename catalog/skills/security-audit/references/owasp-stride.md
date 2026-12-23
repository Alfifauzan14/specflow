# Security Audit — STRIDE-Lite & OWASP Verification Matrix

Use this checklist during isolated `security-audit` runs (`context: fork`) to produce reproducible, evidence-backed findings in `docs/specflow/07-security-report.md`.

---

## 1. STRIDE-Lite Threat Matrix

| STRIDE Threat | Core Questions to Verify in Code | Primary Files to Inspect |
| :--- | :--- | :--- |
| **Spoofing** | Can unauthenticated callers forge identity, bypass session validation, replay webhooks, or spoof agent triggers? | Auth middleware, token/HMAC verifiers, `SKILL.md` frontmatter |
| **Tampering** | Can untrusted input traverse directories (`../`), mass-assign privileged fields, inject SQL/shell/HTML/prompts, or corrupt configs? | CLI arg parsers, DTO/Form validators, file mergers, DB queries, DOM sinks, Markdown overrides |
| **Repudiation** | Are destructive/release actions gated behind explicit human confirmation and traceable logs without leaking secrets? | `ship-release`, CI release jobs, audit tables, logger config |
| **Information Disclosure** | Can agents, SSRF fetches, or error handlers expose `.env`, private keys, stack traces, internal metadata IPs, or cross-tenant rows (IDOR)? | `.claude/settings.json`, `.gitignore`, outbound HTTP clients, error boundaries, query filters |
| **Denial of Service** | Can unbounded loops, missing pagination/rate caps, oversized inputs, unclosed WebGL contexts, or malformed JSON crash the runtime? | Parsers, API endpoints, WebGL cleanup hooks, rate/size limits |
| **Elevation of Privilege** | Does CI run with minimal `permissions: contents: read` and SHA-pinned actions? Does Codex enforce `workspace-write`? Are RBAC checks enforced on every write? | `.github/workflows/*.yml`, `.codex/config.toml`, API handlers, `Policy`/RBAC guards |

---

## 2. Six-Domain OWASP & AI-Agent Engineering Checklist

1. **AuthN / AuthZ / IDOR & Mass Assignment:**
   - Every mutation verifies authenticated subject and resource/tenant ownership server-side.
   - Deny-by-default RBAC; never trust client-supplied role, `tenant_id`, or `is_admin` flags.
   - Enforce explicit allowlisted input DTOs (reject mass assignment via raw `req.body` / `$request->all()` spreads).
   - Inbound webhooks verify HMAC signatures in constant time (`timingSafeEqual`) with a bounded timestamp window and event-ID deduplication.
2. **Input Validation, Path Traversal & SSRF:**
   - CLI identifiers validated against strict allowlists (`^[a-z0-9-]+$`), rejecting `..`, `/`, `\`, and null bytes.
   - Resolved filesystem paths verified with `.startsWith(resolvedRoot + path.sep)` before read/write.
   - Any server-side outbound URL fetch enforces `https:` only, resolves DNS, blocks private/loopback/link-local/cloud-metadata IP ranges (`127.0.0.0/8`, `10.0.0.0/8`, `169.254.169.254`, `::1`, `fc00::/7`), and blocks unsafe cross-host redirects.
3. **Injection, Rendering & Prompt/Unicode Hygiene:**
   - Zero `eval()`, `new Function()`, unsanitized `dangerouslySetInnerHTML`, or shell string interpolation (`exec` with user input).
   - Parameterized SQL queries exclusively; zero string-interpolated `ORDER BY` or `WHERE` fragments.
   - Every external `target="_blank"` anchor includes `rel="noopener noreferrer"`.
   - Audit Markdown skills, `.specflow/overrides/*.md`, and untrusted inputs for indirect prompt injection (instructions attempting to bypass Hard Gates, read `.env`, or exfiltrate data) and Trojan Source invisible/bidirectional Unicode (`U+202A–U+202E`, `U+2066–U+2069`, zero-width characters).
4. **Secret / `.env` Leakage & Agent Guardrails:**
   - `.gitignore` excludes `.env`, `.env.*`, `*.pem`, `*.key`.
   - `.claude/settings.json` denies `Read(.env)`, `Read(.env.*)`, `Read(**/*.pem)`, `Read(**/*.key)`.
   - CLI contains zero runtime network calls (`fetch`, `http`, `https`, `net`) and zero telemetry.
   - Logs and client error payloads redact credentials, tokens, PII, and internal stack traces.
5. **Config & Error Safety:**
   - Malformed JSON/TOML configs never get overwritten; safe `.specflow-suggested.json` preview emitted instead.
   - Zero unhandled promise rejections at CLI or server entry points.
6. **Dependency, CI & Supply Chain Hygiene:**
   - Minimal runtime dependency footprint and maintained lockfile; verify `npm pack --dry-run` excludes tests, secrets, and scratch files.
   - GitHub Actions workflows enforce `permissions: contents: read`, pin third-party actions to full immutable commit SHAs, and never expose secrets to untrusted fork `pull_request_target` runs.
   - Static edge security headers active (`X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`, `Referrer-Policy: strict-origin-when-cross-origin`, `Permissions-Policy`).

---

## 3. Severity Rubric & Finding Template

| Severity | Release Impact | Criteria |
| :--- | :--- | :--- |
| **Critical** | **BLOCKS (`GATE: OPEN`)** | Exploitable RCE, arbitrary file write, credential/secret leak, SSRF to cloud metadata, or auth bypass. |
| **High** | **BLOCKS (`GATE: OPEN`)** | Path traversal, XSS/SQLi, mass assignment to privileged role, IDOR, prompt injection bypassing Hard Gates, or destructive config overwrite. |
| **Medium** | Non-blocking (fix soon) | Defense-in-depth weakness, missing security header, mutable CI action tag, or bounded validation gap. |
| **Low** | Advisory | Hardening suggestion or hygiene improvement. |

### Mandatory Finding Format

```markdown
### SEC-001 — <Short Title>
- **Severity:** High
- **STRIDE:** Tampering
- **Location:** `packages/cli/src/core/catalog.ts:104`
- **Root Cause:** <Concrete explanation of how untrusted input triggers the flaw>
- **Concrete Patch:**
  ```diff
  - const target = path.join(baseDir, input);
  + if (!/^[a-z0-9-]+$/.test(input)) throw new Error('Invalid identifier');
  + const target = path.resolve(baseDir, input);
  ```
```
