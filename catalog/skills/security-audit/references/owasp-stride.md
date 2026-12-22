# Security Audit — STRIDE-Lite & OWASP Verification Matrix

Use this checklist during isolated `security-audit` runs (`context: fork`) to produce reproducible, evidence-backed findings in `docs/specflow/07-security-report.md`.

---

## 1. STRIDE-Lite Threat Matrix

| STRIDE Threat | Core Questions to Verify in Code | Primary Files to Inspect |
| :--- | :--- | :--- |
| **Spoofing** | Can unauthenticated callers forge identity, bypass session validation, or spoof agent triggers? | Auth middleware, token verifiers, `SKILL.md` frontmatter |
| **Tampering** | Can untrusted input traverse directories (`../`), inject SQL/shell/HTML, or corrupt existing configs? | CLI arg parsers, file mergers, DB queries, DOM sinks |
| **Repudiation** | Are destructive/release actions gated behind explicit human confirmation and traceable logs? | `ship-release`, CI release jobs, audit tables |
| **Information Disclosure** | Can agents or error handlers expose `.env`, private keys, stack traces, or cross-tenant rows (IDOR)? | `.claude/settings.json`, `.gitignore`, error boundaries, query filters |
| **Denial of Service** | Can unbounded loops, oversized inputs, unclosed WebGL contexts, or malformed JSON crash the runtime? | Parsers, WebGL cleanup hooks, rate/size limits |
| **Elevation of Privilege** | Does CI run with minimal `permissions: contents: read`? Does Codex enforce `workspace-write`? Are RBAC checks enforced on every write? | `.github/workflows/*.yml`, `.codex/config.toml`, API handlers |

---

## 2. Six-Domain OWASP Engineering Checklist

1. **AuthN / AuthZ / IDOR:**
   - Every mutation verifies authenticated subject and resource ownership server-side.
   - Deny-by-default RBAC; no client-supplied role flags trusted.
2. **Input Validation & Path Traversal:**
   - CLI identifiers validated against strict allowlists (`^[a-z0-9-]+$`), rejecting `..`, `/`, `\`, and null bytes.
   - Resolved paths verified with `.startsWith(resolvedRoot + path.sep)` before read/write.
3. **Injection & Unsafe Execution:**
   - Zero `eval()`, `new Function()`, unsanitized `dangerouslySetInnerHTML`, or shell string interpolation (`exec` with user input).
   - Parameterized SQL queries exclusively.
4. **Secret / `.env` Leakage & Agent Guardrails:**
   - `.gitignore` excludes `.env`, `.env.*`, `*.pem`, `*.key`.
   - `.claude/settings.json` denies `Read(.env)`, `Read(.env.*)`, `Read(**/*.pem)`, `Read(**/*.key)`.
   - CLI contains zero runtime network calls (`fetch`, `http`, `https`, `net`) and zero telemetry.
5. **Config & Error Safety:**
   - Malformed JSON/TOML configs never get overwritten; safe `.specflow-suggested.json` preview emitted instead.
   - Zero unhandled promise rejections at CLI entry points.
6. **Dependency & Supply Chain Hygiene:**
   - Minimal runtime dependency footprint, committed lockfile, least-privilege CI `permissions`, static security headers (`X-Content-Type-Options`, `X-Frame-Options`, `Referrer-Policy`).

---

## 3. Severity Rubric & Finding Template

| Severity | Release Impact | Criteria |
| :--- | :--- | :--- |
| **Critical** | **BLOCKS (`GATE: OPEN`)** | Exploitable RCE, arbitrary file write, credential/secret leak, or auth bypass. |
| **High** | **BLOCKS (`GATE: OPEN`)** | Path traversal, XSS/SQLi, IDOR/privilege flaw, or destructive config overwrite. |
| **Medium** | Non-blocking (fix soon) | Defense-in-depth weakness, missing security header, or bounded validation gap. |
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
