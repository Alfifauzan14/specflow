export const INIT_COMMAND = 'npx @alfifauzan/specflow init';
export const DOCTOR_COMMAND = 'npx @alfifauzan/specflow doctor --strict';

export interface GuardrailSwitch {
  id: 'secretDeny' | 'forkedAudit' | 'manualRelease';
  label: string;
  configTarget: string;
  rule: string;
}

export const GUARDRAIL_SWITCHES: readonly GuardrailSwitch[] = [
  {
    id: 'secretDeny',
    label: 'Secret Read Deny Rules',
    configTarget: '.claude/settings.json',
    rule: 'Blocks .env, .env.*, *.pem, and *.key reads.',
  },
  {
    id: 'forkedAudit',
    label: 'Isolated Security Context',
    configTarget: 'security-audit/SKILL.md',
    rule: 'Runs STRIDE review inside context: fork.',
  },
  {
    id: 'manualRelease',
    label: 'Human Release Lock',
    configTarget: 'ship-release/SKILL.md',
    rule: 'Enforces disable-model-invocation: true.',
  },
] as const;

export const ARTIFACT_MARQUEE = [
  '01-discovery.md',
  '02-prd.md',
  '03-architecture.md',
  '04-tasks.md',
  '05-db-schema.md',
  '06-ui-system.md',
  '07-security-report.md',
  '08-qa-checklist.md',
  'Zero Network CLI',
  'Sentinel Safe Merge',
] as const;

export interface SkillOverviewCopy {
  modeLabel: string;
  oneLine: string;
  explanation: string;
  hardGate: string;
}

export const SKILL_OVERVIEW_COPY: Readonly<Record<string, SkillOverviewCopy>> = {
  'deep-discover': {
    modeLabel: 'interview',
    oneLine: 'Interactive multi-round interview locking actors, invariants, and non-goals.',
    explanation:
      'Runs a structured multi-round discovery interview (3–5 focused questions per round, prioritizing interactive multiple-choice prompts with recommended defaults and compact A/B/C fallback) before any code is written. It surfaces actors, RBAC rules, idempotency, LAN/offline constraints, failure modes, and explicit v1.0 non-goals.',
    hardGate: 'Zero application source code may be written during discovery.',
  },
  'spec-docs': {
    modeLabel: 'specs + ADR',
    oneLine: 'Generates PRD, ADR trade-offs, slice tasks, and AGENTS.md.',
    explanation:
      'Compiles locked answers from 01-discovery.md into formal product requirements, a technical architecture document with mandatory Architecture Decision Record trade-offs, and an ordered vertical-slice task checklist. It also safely merges repository rules into root AGENTS.md using sentinel markers.',
    hardGate: 'Requires 01-discovery.md, an ADR trade-off table, and testable Acceptance Criteria per task.',
  },
  'db-schema': {
    modeLabel: 'data model',
    oneLine: 'Normalized DDL, integer-cent money, indexes, and migrations.',
    explanation:
      'Designs a normalized, database-enforced schema specification covering primary and foreign keys, CHECK constraints, query-aligned composite indexes, and reversible expand-and-contract migrations. It eliminates silent data corruption and rounding bugs before any ORM or migration runs.',
    hardGate: 'Monetary fields must use BIGINT minor units + ISO currency codes—never FLOAT or DOUBLE.',
  },
  'ui-system': {
    modeLabel: 'design tokens',
    oneLine: 'Flat design tokens, states, and 3-viewport layout gates.',
    explanation:
      'Defines the visual art direction, WCAG 2.1 AA+ color tokens, typography scale, four component states (Default, Loading, Empty, Error), and plain human copy standards. It prevents generic AI visual clutter and enforces responsive verification across desktop, tablet, and mobile screens.',
    hardGate: 'Bans unrequested gradients, neon glow, and pill spam; enforces 1440px, 820px, and 390px checks.',
  },
  'build-slice': {
    modeLabel: '1 slice / run',
    oneLine: 'Ships strictly one unchecked task with passing tests.',
    explanation:
      'Executes exactly one unchecked vertical slice from 04-tasks.md end-to-end while reading all locked specs first. It enforces strict TypeScript typing, explicit empty/loading/error handling, and clean diffs without touching unrelated modules.',
    hardGate: 'Strictly one unchecked slice per run; build and unit tests must pass before ticking the box.',
  },
  'security-audit': {
    modeLabel: 'context: fork',
    oneLine: 'Isolated STRIDE-lite audit with prod-scoped deps and file:line patches.',
    explanation:
      'Audits the repository inside an isolated context: fork session so security reviews stay objective. It sweeps AuthN/AuthZ/IDOR, traversal, SSRF, injection, and secret/.env guardrails, separates production dependencies (npm audit --omit=dev) from dev-only tooling, and checks engine/peer compatibility before recommending major upgrades.',
    hardGate: 'Isolated context: fork; prod-scoped dependency triage + Compatibility Gate + exact file:line patches.',
  },
  'verify-qa': {
    modeLabel: 'live QA gate',
    oneLine: '1-to-1 discovery traceability + live browser runtime verification.',
    explanation:
      'Verifies the built codebase against every user journey, failure mode, and non-functional budget locked in 01-discovery.md and 02-prd.md. Beyond builds and unit tests, it enforces an Anti Paper Compliance Live Browser Hard Gate on Web/UI apps covering real clicks, rapid interactions, LAN/non-HTTPS APIs, and @media print layouts.',
    hardGate: 'Live browser runtime verification required for Web/UI surfaces—no paper-compliance GATE: PASS.',
  },
  'ship-release': {
    modeLabel: 'manual only',
    oneLine: 'Manual release gate drafting CHANGELOG.md without auto-push.',
    explanation:
      'Acts as a strict manual release checklist that confirms upstream security and QA gates passed, verifies npm tarball contents, and drafts Keep a Changelog release notes. It hands exact copy-ready tag and publish commands to the human maintainer.',
    hardGate: 'disable-model-invocation: true; blocks release on Critical/High issues and never auto-pushes.',
  },
  'change-spec': {
    modeLabel: 'auto-included',
    oneLine: 'Propagates mid-project requirement changes cleanly across docs/specflow/01–08, migrations, and tests.',
    explanation:
      'Handles mid-sprint requirement changes without letting locked specs drift behind code. Before editing routes, schemas, or tests, it audits every file in docs/specflow/, updates affected specs with a dated Change Log entry, plans reversible migrations, and schedules follow-up vertical slices.',
    hardGate: 'Must audit and synchronize all impacted specs (01–08), plan reversible DB migrations, and log the change before closing.',
  },
};

export interface FaqItem {
  id: string;
  question: string;
  answer: string;
}

export const FAQ_ITEMS: readonly FaqItem[] = [
  {
    id: 'why-specflow',
    question: 'Why SpecFlow instead of direct prompting?',
    answer:
      'SpecFlow writes versioned Markdown specs into docs/specflow/ before coding begins so decisions survive session compaction and stay identical across Claude Code, Codex CLI, Cursor, and Antigravity.',
  },
  {
    id: 'existing-configs',
    question: 'Will init overwrite my existing CLAUDE.md or AGENTS.md?',
    answer:
      'Never. Updates are strictly scoped between <!-- specflow:start --> and <!-- specflow:end --> markers. Custom rules above or below stay untouched byte-for-byte.',
  },
  {
    id: 'malformed-json',
    question: 'What happens if .claude/settings.json has invalid JSON?',
    answer:
      'SpecFlow aborts safely without modifying your broken file and writes a clean .claude/settings.specflow-suggested.json preview for manual review.',
  },
  {
    id: 'offline-cli',
    question: 'Does the CLI make network calls or collect telemetry?',
    answer:
      'Zero runtime network calls and zero telemetry. All 8 core pipeline skills, the built-in change-spec companion, nested references/, and 4 stack override presets are bundled inside the npm package at build time.',
  },
  {
    id: 'overrides-and-doctor',
    question: 'How do .specflow/overrides/ and doctor --strict work?',
    answer:
      'Run npx @alfifauzan/specflow override <stack> (or add .specflow/overrides/<skill>.md) to tune Purpose Gates while keeping Hard Gates locked. Run npx @alfifauzan/specflow doctor --strict in CI—Checks 4–6 are adapter-aware so single-agent --target setups pass cleanly.',
  },
  {
    id: 'license-contribute',
    question: 'Is SpecFlow MIT-licensed for commercial teams?',
    answer:
      'Yes. SpecFlow is MIT-licensed with zero backend server, no accounts, and no bundled proxy—every skill runs directly on your own coding agent subscription.',
  },
] as const;

export interface FooterLink {
  label: string;
  href: string;
  external: boolean;
}

export const FOOTER_LINKS: readonly FooterLink[] = [
  { label: 'Docs', href: '#/docs/quickstart', external: false },
  { label: 'GitHub', href: 'https://github.com/alfifauzan14/specflow', external: true },
  { label: 'npm', href: 'https://www.npmjs.com/package/@alfifauzan/specflow', external: true },
  { label: 'Security', href: 'https://github.com/alfifauzan14/specflow/blob/main/SECURITY.md', external: true },
  { label: 'License', href: 'https://github.com/alfifauzan14/specflow/blob/main/LICENSE', external: true },
] as const;
