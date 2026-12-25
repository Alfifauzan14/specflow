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
    headline: 'Clarify what you are building before writing code.',
    skillCommand: 'deep-discover',
    inputTitle: 'Your Idea',
    inputFiles: ['Feature or app idea', 'Goals & constraints'],
    activeSkills: ['deep-discover'],
    outputTitle: 'Discovery Brief',
    outputFiles: ['docs/specflow/01-discovery.md'],
    accent: '#2A8C6A',
    bullets: [
      'Asks 3–5 short multiple-choice questions per round with helpful defaults.',
      'Clarifies users, permissions, edge cases, and what to leave out of v1.',
      'Focuses strictly on planning—no code is written during this step.',
    ],
  },
  {
    id: 'specify',
    num: '02',
    label: 'Specify',
    headline: 'Turn your answers into clear project blueprints.',
    skillCommand: 'spec-docs',
    inputTitle: 'Discovery Brief',
    inputFiles: ['01-discovery.md'],
    activeSkills: ['spec-docs', 'db-schema', 'ui-system'],
    outputTitle: 'Project Blueprints',
    outputFiles: [
      '02-prd.md · 03-architecture.md',
      '04-tasks.md · 05-db-schema.md',
      '06-ui-system.md · AGENTS.md',
    ],
    accent: '#2A8C6A',
    bullets: [
      'Writes clear requirements, architecture choices, task lists, and AI rules.',
      'Plans clean database tables, relationships, and exact money fields.',
      'Sets accessible colors, UI states, and desktop/mobile layout rules.',
    ],
  },
  {
    id: 'build',
    num: '03',
    label: 'Build',
    headline: 'Build one small task at a time—tested as you go.',
    skillCommand: 'build-slice',
    inputTitle: 'Task Checklist',
    inputFiles: ['04-tasks.md', 'Saved specs 01–06'],
    activeSkills: ['build-slice'],
    outputTitle: 'Tested Feature',
    outputFiles: ['Working code + tests', 'Updated 04-tasks.md'],
    accent: '#2A8C6A',
    bullets: [
      'Reads your saved specs first so the AI follows the agreed plan.',
      'Handles empty, loading, and error states cleanly with zero placeholders.',
      'Checks off a task only after the build and automated tests pass.',
    ],
  },
  {
    id: 'verify-ship',
    num: '04',
    label: 'Verify & Ship',
    headline: 'Check security, test in a real browser, and ship safely.',
    skillCommand: 'security-audit',
    inputTitle: 'Completed Tasks',
    inputFiles: ['Passing build + tests'],
    activeSkills: ['security-audit', 'verify-qa', 'ship-release'],
    outputTitle: 'Release Checklist',
    outputFiles: ['07-security-report.md', '08-qa-checklist.md', 'CHANGELOG.md (manual approval)'],
    accent: '#E86A4A',
    bullets: [
      'Reviews security risks in a fresh session with exact file and line fixes.',
      'Verifies real user flows in a live browser to catch hidden runtime bugs.',
      'Drafts release notes and waits for your manual approval before shipping.',
    ],
  },
] as const;
