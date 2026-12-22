# Security Policy

## Supported Versions

| Version | Supported |
| :--- | :--- |
| `1.x` | Yes |
| `0.x` | Security patches applied to the latest minor release |

## Security Guarantees

SpecFlow enforces strict local-first and least-privilege defaults:

- **Zero Runtime Network Calls (`packages/cli`):** All canonical skills are bundled at build time; the CLI never fetches remote code or sends telemetry.
- **Strict Input Whitelisting:** `specflow add <skill-name>` validates identifiers against `^[a-z0-9-]+$` and bundled catalog entries, rejecting any path traversal sequence (`..`, `/`, `\`).
- **Non-Destructive Config Merging:** Malformed `.claude/settings.json` files are never overwritten; SpecFlow aborts safely and writes `.claude/settings.specflow-suggested.json` instead.
- **Opt-In Agent Guardrails:** Secret read deny rules (`Read(.env)`, `Read(.env.*)`, `Read(**/*.pem)`, `Read(**/*.key)`), Codex `workspace-write` sandbox mode, `context: fork` isolation on `security-audit`, and `disable-model-invocation: true` on `ship-release`.

## Reporting a Vulnerability

Please **do not** report security vulnerabilities through public GitHub issues.

Submit a private report through GitHub Security Advisories:

- URL: `https://github.com/alfifauzan14/specflow/security/advisories/new`

Include the affected component (`packages/cli`, `catalog/skills`, `apps/web`, or `scripts/sync-catalog.mjs`), reproduction steps, and estimated impact.

### Response Targets

- **Acknowledgment:** Within 48 hours
- **Initial Triage & Severity Assessment:** Within 5 business days
- **Remediation & Coordinated Disclosure:** Critical and High vulnerabilities are prioritized for immediate patch releases
