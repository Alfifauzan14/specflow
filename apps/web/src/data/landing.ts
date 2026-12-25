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
    label: 'Block Reading Secret Files',
    configTarget: '.claude/settings.json',
    rule: 'Stops AI agents from reading .env, .env.*, *.pem, and *.key files.',
  },
  {
    id: 'forkedAudit',
    label: 'Independent Security Review',
    configTarget: 'security-audit/SKILL.md',
    rule: 'Checks security in a fresh session (context: fork) for unbiased results.',
  },
  {
    id: 'manualRelease',
    label: 'Manual Release Approval',
    configTarget: 'ship-release/SKILL.md',
    rule: 'Requires your explicit command before preparing a release (manual only).',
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
  '100% Offline CLI',
  'Safe Config Merge',
] as const;

export interface SkillOverviewCopy {
  modeLabel: string;
  oneLine: string;
  explanation: string;
  hardGate: string;
}

export const SKILL_OVERVIEW_COPY: Readonly<Record<string, SkillOverviewCopy>> = {
  'deep-discover': {
    modeLabel: 'planning',
    oneLine: 'Asks quick questions to clarify your app idea, users, and edge cases.',
    explanation:
      'Guides you through short multiple-choice rounds (3–5 questions at a time with helpful defaults) before any code is written. It clarifies who uses the app, permissions, edge cases, network or offline limits, and what to leave out of v1.',
    hardGate: 'No source code may be written during planning—only your discovery brief.',
  },
  'spec-docs': {
    modeLabel: 'blueprints',
    oneLine: 'Turns your answers into clear requirements, architecture, tasks, and AI rules.',
    explanation:
      'Converts 01-discovery.md into organized project files: a product spec (PRD), technical architecture with key trade-offs, a step-by-step task checklist, and shared rules in AGENTS.md so every AI tool follows the same plan.',
    hardGate: 'Requires 01-discovery.md first, clear technical trade-offs, and testable task checklists.',
  },
  'db-schema': {
    modeLabel: 'database',
    oneLine: 'Plans clean database tables, relationships, indexes, and safe migrations.',
    explanation:
      'Designs your database structure before coding starts—including table relationships, validation rules, query indexes, duplicate-request protection, and reversible migrations. Skips cleanly if your project does not need a database.',
    hardGate: 'Money fields must use exact integer minor units (like cents)—never floating-point numbers.',
  },
  'ui-system': {
    modeLabel: 'design',
    oneLine: 'Sets colors, typography, UI states, and desktop/mobile layout rules.',
    explanation:
      'Creates a clean visual guide covering readable colors, typography, plain human copy, and all four UI states (default, loading, empty, error). Prevents generic AI clutter and checks desktop, tablet, and phone layouts.',
    hardGate: 'Bans cluttered AI styling and verifies responsive layouts across 1440px, 820px, and 390px screens.',
  },
  'build-slice': {
    modeLabel: '1 task / run',
    oneLine: 'Builds one small task from your checklist and verifies it with tests.',
    explanation:
      'Picks the next unchecked task from 04-tasks.md, reads your saved specs first, and builds that single feature end-to-end with proper loading, empty, and error handling—without touching unrelated files.',
    hardGate: 'Strictly one task per run; the build and automated tests must pass before checking it off.',
  },
  'security-audit': {
    modeLabel: 'fresh session',
    oneLine: 'Reviews your code and configs for security risks and gives exact fixes.',
    explanation:
      'Runs in a separate, clean session (context: fork) so security checks stay objective. It checks login/permissions, unsafe inputs, leaked secrets, and production dependencies (separating dev tools from real app risks), with exact file and line fixes.',
    hardGate: 'Runs in an isolated session, audits production dependencies, and gives exact file:line fixes.',
  },
  'verify-qa': {
    modeLabel: 'real QA',
    oneLine: 'Tests every planned user flow and verifies web apps in a live browser.',
    explanation:
      'Checks your built project against every user flow and edge case saved in 01-discovery.md. Beyond running builds and unit tests, it tests web apps in a real browser to catch broken clicks, print layouts, local-network bugs, and console errors.',
    hardGate: 'Web and UI apps must pass live browser checks—reading code alone is never enough.',
  },
  'ship-release': {
    modeLabel: 'manual only',
    oneLine: 'Checks release readiness, drafts CHANGELOG.md, and waits for your approval.',
    explanation:
      'Runs a final release check to confirm security and QA passed, inspects package files, and writes clear release notes in CHANGELOG.md. It prints ready-to-copy commands so you stay in control of when to tag, push, or publish.',
    hardGate: 'Can only be run manually; blocks release on serious bugs and never auto-pushes code.',
  },
  'change-spec': {
    modeLabel: 'included',
    oneLine: 'Updates your specs, tasks, and tests cleanly when requirements change mid-project.',
    explanation:
      'When a client or team changes a feature halfway through a project, this built-in helper finds every affected file in docs/specflow/, updates the plan, records why it changed, plans safe database migrations, and schedules follow-up tasks and tests.',
    hardGate: 'Updates every affected spec (01–08), plans safe migrations, and logs the change before finishing.',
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
    question: 'Why use SpecFlow instead of just chatting with AI?',
    answer:
      'Chat history gets long, compressed, or lost when you switch tools. SpecFlow saves your plan as plain Markdown files inside docs/specflow/ before coding begins, so Claude Code, Codex CLI, Cursor, and Antigravity all follow the exact same blueprint.',
  },
  {
    id: 'existing-configs',
    question: 'Will SpecFlow overwrite my existing CLAUDE.md or AGENTS.md?',
    answer:
      'No. SpecFlow only writes inside <!-- specflow:start --> and <!-- specflow:end --> markers. Everything else you already wrote stays untouched.',
  },
  {
    id: 'malformed-json',
    question: 'What happens if my .claude/settings.json has a syntax error?',
    answer:
      'SpecFlow never overwrites a broken settings file. It leaves your original file untouched and saves a clean preview at .claude/settings.specflow-suggested.json for you to review.',
  },
  {
    id: 'offline-cli',
    question: 'Does the CLI send data online or collect telemetry?',
    answer:
      'No—zero network calls and zero tracking. All 8 skills, the built-in change-spec helper, checklists, and 4 framework presets are bundled directly inside the npm package.',
  },
  {
    id: 'overrides-and-doctor',
    question: 'Can I customize SpecFlow for Next.js, Laravel, Flutter, or Go?',
    answer:
      'Yes. Run npx @alfifauzan/specflow override <stack> (or add your own Markdown rules in .specflow/overrides/) to adapt SpecFlow to your stack while keeping safety rules active. You can also run npx @alfifauzan/specflow doctor --strict in CI to keep configs healthy.',
  },
  {
    id: 'license-contribute',
    question: 'Is SpecFlow free to use for commercial or client projects?',
    answer:
      'Yes. SpecFlow is 100% open-source under the MIT License with no account, server, or extra subscription—it runs directly on top of the AI coding tool you already use.',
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
