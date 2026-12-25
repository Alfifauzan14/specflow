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
    oneLine: 'Multi-round interview locking actors, invariants, and non-goals.',
    explanation:
      'Runs a structured multi-round discovery interview (3–5 focused questions per round with recommended defaults) before a single line of code is written. It surfaces actors, RBAC rules, idempotency, failure modes, and explicit v1.0 non-goals so your agent never builds on unverified assumptions.',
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
    oneLine: 'Isolated STRIDE-lite audit with file:line patches.',
    explanation:
      'Audits the repository inside an isolated context: fork session so security reviews stay completely objective. It sweeps AuthN/AuthZ/IDOR, path traversal, injection vectors, secret/.env guardrails, and supply-chain hygiene with actionable remediation diffs.',
    hardGate: 'Runs in isolated context: fork; every finding must include exact file:line, severity, and a patch.',
  },
  'verify-qa': {
    modeLabel: '1-to-1 QA',
    oneLine: '1-to-1 discovery edge-case traceability with test counts.',
    explanation:
      'Verifies the built codebase against every user journey, failure mode, and non-functional budget locked in 01-discovery.md and 02-prd.md. It executes real sync-checks, builds, and tests directly and records exact pass/fail counts with zero hand-waving.',
    hardGate: '1-to-1 traceability for every discovery edge case backed by real executed command output.',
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
      'Zero runtime network calls and zero telemetry. All 8 canonical skills and nested references/ banks are bundled inside the npm package at build time.',
  },
  {
    id: 'overrides-and-doctor',
    question: 'How do .specflow/overrides/ and doctor --strict work?',
    answer:
      'Place optional .specflow/overrides/<skill>.md files to tune Purpose Gates per repo while keeping Hard Gates locked. Run npx @alfifauzan/specflow doctor --strict in CI to enforce all 8 hygiene checks.',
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
