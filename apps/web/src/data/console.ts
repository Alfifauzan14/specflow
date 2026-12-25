export type ConsoleAgentId = 'claude' | 'codex' | 'cursor' | 'antigravity';

export interface AgentPreset {
  keyNum: string;
  id: ConsoleAgentId;
  label: string;
  keycapLabel: string;
  prefix: string;
  configPath: string;
}

export interface StagePreset {
  stage: string;
  name: string;
  artifact: string;
}

export interface SocketPreset {
  id: 'pipeline' | 'fork' | 'manual';
  label: string;
  shortLabel: string;
  buttonLabel: string;
  detail: string;
  accent: '#2A8C6A' | '#E86A4A';
  socketX: number;
}

export const CONSOLE_AGENTS: readonly AgentPreset[] = [
  { keyNum: '1', id: 'claude', label: 'Claude', keycapLabel: 'CLAUDE', prefix: '/', configPath: '.claude/skills/' },
  { keyNum: '2', id: 'codex', label: 'Codex', keycapLabel: 'CODEX', prefix: '$', configPath: '.agents/skills/' },
  { keyNum: '3', id: 'cursor', label: 'Cursor', keycapLabel: 'CURSOR', prefix: '@', configPath: '.agents/skills/' },
  { keyNum: '4', id: 'antigravity', label: 'AGY', keycapLabel: 'AGY', prefix: '@', configPath: '.agents/skills/' },
] as const;

export const CONSOLE_STAGES: readonly StagePreset[] = [
  { stage: '01', name: 'deep-discover', artifact: 'docs/specflow/01-discovery.md' },
  { stage: '02', name: 'spec-docs', artifact: 'docs/specflow/02-prd.md' },
  { stage: '03', name: 'db-schema', artifact: 'docs/specflow/05-db-schema.md' },
  { stage: '04', name: 'ui-system', artifact: 'docs/specflow/06-ui-system.md' },
  { stage: '05', name: 'build-slice', artifact: 'src/ + tests/ + 04-tasks.md' },
  { stage: '06', name: 'security-audit', artifact: 'docs/specflow/07-security-report.md' },
  { stage: '07', name: 'verify-qa', artifact: 'docs/specflow/08-qa-checklist.md' },
  { stage: '08', name: 'ship-release', artifact: 'CHANGELOG.md (manual gate)' },
] as const;

// Explicit right-bay patchbay coordinates on 5.20 x 3.00 chassis deck — zero label or mesh overlap
export const SOURCE_JACK_X = 0.96;
export const SOCKET_ROW_Z = -0.96;

export const CONSOLE_SOCKETS: readonly SocketPreset[] = [
  {
    id: 'pipeline',
    label: 'SPEC PIPELINE',
    shortLabel: 'PIPE',
    buttonLabel: 'Pipeline',
    detail: 'Saves step-by-step plans in docs/specflow/',
    accent: '#2A8C6A',
    socketX: 1.42,
  },
  {
    id: 'fork',
    label: 'SAFE AUDIT',
    shortLabel: 'FORK',
    buttonLabel: 'Safe Audit',
    detail: 'Checks security in a fresh session',
    accent: '#E86A4A',
    socketX: 1.86,
  },
  {
    id: 'manual',
    label: 'MANUAL RELEASE',
    shortLabel: 'LOCK',
    buttonLabel: 'Manual Ship',
    detail: 'Waits for your approval before shipping',
    accent: '#E86A4A',
    socketX: 2.30,
  },
] as const;
