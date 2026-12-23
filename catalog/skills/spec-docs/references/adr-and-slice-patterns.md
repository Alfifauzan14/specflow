# Spec Docs — ADR & Vertical-Slice Patterns

Use this checklist while authoring `docs/specflow/02-prd.md`, `03-architecture.md`, `04-tasks.md`, and root `AGENTS.md` to prevent vague requirements, missing trade-offs, and oversized tasks.

---

## 1. Mandatory ADR Trade-Off Table Format (`03-architecture.md`)

Every major architectural decision (runtime, storage engine, state/routing strategy, packaging/distribution, auth boundary, CI runner) MUST appear in one concrete ADR table:

| Decision | Chosen Option | Rejected Alternatives | Trade-Offs & Rationale |
| :--- | :--- | :--- | :--- |
| Example: Package distribution | Bundled offline CLI tarball | Runtime GitHub template fetches | Slightly larger tarball; guarantees offline reliability and zero network attack surface |

### ADR Quality Checks
- **No Strawman Alternatives:** List realistic competing options a senior engineer would genuinely consider.
- **Explicit Downsides:** State at least one honest cost or limitation of the chosen option (not only advantages).
- **Reversibility Signal:** Note whether the decision is cheap to reverse later or a one-way door requiring migration planning.

---

## 2. Atomic Vertical-Slice Sizing Rubric (`04-tasks.md`)

Break work into **vertical slices** (delivering observable end-to-end value + tests), never broad horizontal layers like "build entire backend" or "write all tests at the end".

- **Target Scope:** 1 slice = 1 focused `build-slice` invocation (typically 1–5 source/test files).
- **Dependency Ordering:** Order phases strictly from foundational contracts (types, schema, core modules) to user-facing commands/UI and integration verification.
- **Required Fields per Slice:**
  1. Unique ID and checkbox (`- [ ] T1.1 ...`)
  2. Concrete **Target Files** (real repository paths)
  3. Concrete **Acceptance Criteria** (testable assertions)
- **Phase Verification Block:** Every phase ends with exact commands (`build`, `test`, `sync:check`) that must exit `0`.

---

## 3. Testable Acceptance Criteria Rubric

Replace subjective wording with verifiable checks:

| Weak / Rejected Criterion | Concrete / Accepted Criterion |
| :--- | :--- |
| "Handles errors gracefully" | "Malformed JSON exits `0` with warning and writes `.claude/settings.specflow-suggested.json` without modifying original file" |
| "Secure input validation" | "Rejects `../` and uppercase IDs with exit code `1`; unit test asserts `assertValidSkillId('../etc')` throws" |
| "Fast performance" | "Cold local CLI invocation completes in `< 300ms`; web JS bundle excluding lazy 3D chunk is `< 250KB` gzipped" |
| "Responsive UI" | "Zero horizontal overflow (`scrollWidth <= innerWidth`) verified at `1440px`, `820px`, and `390px`" |

---

## 4. Non-Destructive `AGENTS.md` Sentinel Contract

When generating or updating root `AGENTS.md`:
1. Wrap SpecFlow-managed rules strictly inside `<!-- specflow:start -->` and `<!-- specflow:end -->`.
2. Preserve all custom repository instructions above and below those markers byte-for-byte.
3. Explicitly lock: reading order (`docs/specflow/`), toolchain constraints, verification gate commands, and secret/release safety prohibitions.
