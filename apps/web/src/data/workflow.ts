export type WorkflowAgentId = 'claude' | 'codex' | 'cursor' | 'antigravity';

export interface WorkflowAgent {
  id: WorkflowAgentId;
  label: string;
  prefix: string;
  rulesFile: string;
}

export interface WorkflowStep {
  id: string;
  num: string;
  label: string;
  headline: string;
  skillCommand: string;
  inputTitle: string;
  inputFiles: readonly string[];
  activeSkills: readonly string[];
  outputTitle: string;
  outputFiles: readonly string[];
  accent: '#2A8C6A' | '#E86A4A';
  bullets: readonly [string, string, string];
}

export const AUTO_ADVANCE_MS = 5200;

export const WORKFLOW_AGENTS: readonly WorkflowAgent[] = [
  { id: 'claude', label: 'Claude', prefix: '/', rulesFile: 'CLAUDE.md -> @AGENTS.md' },
  { id: 'codex', label: 'Codex', prefix: '$', rulesFile: 'AGENTS.md + config.toml' },
  { id: 'cursor', label: 'Cursor', prefix: '@', rulesFile: 'AGENTS.md + .agents/' },
  { id: 'antigravity', label: 'Antigravity', prefix: '@', rulesFile: 'AGENTS.md + .agents/' },
] as const;

export const WORKFLOW_STEPS: readonly WorkflowStep[] = [
  {
    id: 'discover',
    num: '01',
    label: 'Discover',
    headline: 'Lock actors, invariants, and failure modes first.',
    skillCommand: 'deep-discover',
    inputTitle: 'Product Prompt',
    inputFiles: ['Raw feature idea', 'Domain constraints'],
    activeSkills: ['deep-discover'],
    outputTitle: 'Discovery Brief',
    outputFiles: ['docs/specflow/01-discovery.md'],
    accent: '#2A8C6A',
    bullets: [
      '3–5 focused questions per round with senior recommended defaults.',
      'Locks RBAC, idempotency, failure mitigations, and explicit non-goals.',
      'Hard gate: zero code written during discovery.',
    ],
  },
  {
    id: 'specify',
    num: '02',
    label: 'Specify',
    headline: 'Compile discovery into versioned engineering specs.',
    skillCommand: 'spec-docs',
    inputTitle: 'Locked Discovery',
    inputFiles: ['01-discovery.md'],
    activeSkills: ['spec-docs', 'db-schema', 'ui-system'],
    outputTitle: 'Blueprint Suite',
    outputFiles: [
      '02-prd.md · 03-architecture.md',
      '04-tasks.md · 05-db-schema.md',
      '06-ui-system.md · AGENTS.md',
    ],
    accent: '#2A8C6A',
    bullets: [
      'Writes PRD, ADR trade-off architecture, atomic tasks, and AGENTS.md.',
      'Enforces integer-cent money and CHECK constraints in 05-db-schema.md.',
      'Locks accessible tokens and 3-viewport layout gates in 06-ui-system.md.',
    ],
  },
  {
    id: 'build',
    num: '03',
    label: 'Build',
    headline: 'Ship strictly one unchecked vertical slice at a time.',
    skillCommand: 'build-slice',
    inputTitle: 'Atomic Task Queue',
    inputFiles: ['04-tasks.md', 'Locked specs 01–06'],
    activeSkills: ['build-slice'],
    outputTitle: 'Verified Slice',
    outputFiles: ['Working src/ + unit tests', 'Checked-off 04-tasks.md'],
    accent: '#2A8C6A',
    bullets: [
      'Reads locked specs before touching a single source file.',
      'Enforces empty, loading, and error handling with zero placeholders.',
      'Ticks the task checkbox only after build and unit tests pass.',
    ],
  },
  {
    id: 'verify-ship',
    num: '04',
    label: 'Verify & Ship',
    headline: 'Forked audit, 1-to-1 QA, and manual release gate.',
    skillCommand: 'security-audit',
    inputTitle: 'Completed Slices',
    inputFiles: ['Passing build + tests'],
    activeSkills: ['security-audit', 'verify-qa', 'ship-release'],
    outputTitle: 'Release Artifacts',
    outputFiles: ['07-security-report.md', '08-qa-checklist.md', 'CHANGELOG.md (manual gate)'],
    accent: '#E86A4A',
    bullets: [
      'Isolated context: fork STRIDE audit with file:line patches.',
      '1-to-1 traceability mapping discovery edge cases to executed tests.',
      'Manual-only /ship-release blocks push until a human approves.',
    ],
  },
] as const;
