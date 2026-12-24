import fs from 'node:fs';
import path from 'node:path';
import pc from 'picocolors';
import { normalizeNewlines } from '../core/catalog.js';
import { detectConfiguredAgents } from '../core/detector.js';
import type { AgentTarget } from '../core/types.js';

export type StageGateStatus = 'PASS' | 'OPEN' | 'PRESENT' | 'MISSING';

export interface StatusCommandOptions {
  json?: boolean;
  cwd?: string;
}

export interface ParsedGate {
  status: 'PASS' | 'OPEN';
  reason: string | null;
}

export interface TaskChecklistSummary {
  filePath: string | null;
  total: number;
  completed: number;
  remaining: number;
  nextTask: string | null;
}

export interface StatusStageReport {
  stage: string;
  skill: string;
  artifacts: string[];
  presentArtifacts: string[];
  missingArtifacts: string[];
  gate: StageGateStatus;
  reason: string | null;
}

export interface StatusNextAction {
  skill: string | null;
  reason: string;
  commands: {
    claude: string;
    codex: string;
    universal: string;
  } | null;
}

export interface StatusReport {
  rootDir: string;
  docsDirExists: boolean;
  configuredAgents: AgentTarget[];
  stages: StatusStageReport[];
  tasks: TaskChecklistSummary;
  summary: {
    pass: number;
    open: number;
    present: number;
    missing: number;
    total: number;
  };
  nextAction: StatusNextAction;
}

const GATE_LINE_RE =
  /^GATE:\s*(PASS|OPEN)(?:\s*\(([^)]*)\)|\s*[:\-–—]\s*(.+)|\s+(.+))?\s*$/i;
const TASK_CHECKBOX_RE = /^\s*[-*+]\s+\[([ xX])\]\s+(.+)$/;
const FENCE_RE = /^\s*(?:```|~~~)/;

function isRegularFile(filePath: string): boolean {
  try {
    return fs.existsSync(filePath) && fs.statSync(filePath).isFile();
  } catch {
    return false;
  }
}

function isDirectory(dirPath: string): boolean {
  try {
    return fs.existsSync(dirPath) && fs.statSync(dirPath).isDirectory();
  } catch {
    return false;
  }
}

function readUtf8Safe(filePath: string): string | null {
  if (!isRegularFile(filePath)) {
    return null;
  }
  try {
    return normalizeNewlines(fs.readFileSync(filePath, 'utf8'));
  } catch {
    return null;
  }
}

function cleanTaskTitle(rawTitle: string): string {
  const collapsed = rawTitle.replace(/\*\*/g, '').replace(/`/g, '').replace(/\s+/g, ' ').trim();
  const colonIdx = collapsed.indexOf(':');
  const concise = colonIdx > 0 && colonIdx <= 72 ? collapsed.slice(0, colonIdx).trim() : collapsed;
  return concise.length > 76 ? `${concise.slice(0, 73)}...` : concise;
}

export function parseGateMarker(rawContent: string): ParsedGate | null {
  const lines = normalizeNewlines(rawContent).split('\n');
  let lastMatch: ParsedGate | null = null;

  for (const rawLine of lines) {
    const cleaned = rawLine.trim().replace(/^\*+|\*+$/g, '').trim();
    const match = cleaned.match(GATE_LINE_RE);
    if (!match) {
      continue;
    }

    const rawStatus = (match[1] ?? '').toUpperCase();
    const status: 'PASS' | 'OPEN' = rawStatus === 'PASS' ? 'PASS' : 'OPEN';
    const rawReason = match[2] ?? match[3] ?? match[4] ?? '';
    const trimmedReason = rawReason.trim();

    lastMatch = {
      status,
      reason: trimmedReason.length > 0 ? trimmedReason : null,
    };
  }

  return lastMatch;
}

export function parseTaskCheckboxes(
  rawContent: string,
  filePath: string | null = null,
): TaskChecklistSummary {
  const lines = normalizeNewlines(rawContent).split('\n');
  let inFence = false;
  let completed = 0;
  let remaining = 0;
  let nextTask: string | null = null;

  for (const line of lines) {
    if (FENCE_RE.test(line)) {
      inFence = !inFence;
      continue;
    }
    if (inFence) {
      continue;
    }

    const match = line.match(TASK_CHECKBOX_RE);
    if (!match) {
      continue;
    }

    const state = match[1] ?? ' ';
    const label = match[2] ?? '';
    if (state === 'x' || state === 'X') {
      completed += 1;
    } else {
      remaining += 1;
      if (nextTask === null) {
        nextTask = cleanTaskTitle(label);
      }
    }
  }

  return {
    filePath,
    total: completed + remaining,
    completed,
    remaining,
    nextTask,
  };
}

function resolveTasksFile(rootDir: string): { relPath: string; fullPath: string } | null {
  const canonicalRel = 'docs/specflow/04-tasks.md';
  const canonicalFull = path.join(rootDir, 'docs', 'specflow', '04-tasks.md');
  if (isRegularFile(canonicalFull)) {
    return { relPath: canonicalRel, fullPath: canonicalFull };
  }

  const roadmapRel = 'docs/specflow/04-tasks-and-oss-roadmap.md';
  const roadmapFull = path.join(rootDir, 'docs', 'specflow', '04-tasks-and-oss-roadmap.md');
  if (isRegularFile(roadmapFull)) {
    return { relPath: roadmapRel, fullPath: roadmapFull };
  }

  return null;
}

function evaluateSingleArtifactStage(
  rootDir: string,
  stage: string,
  skill: string,
  relPath: string,
): StatusStageReport {
  const fullPath = path.join(rootDir, ...relPath.split('/'));
  const content = readUtf8Safe(fullPath);

  if (content === null) {
    return {
      stage,
      skill,
      artifacts: [relPath],
      presentArtifacts: [],
      missingArtifacts: [relPath],
      gate: 'MISSING',
      reason: null,
    };
  }

  const parsedGate = parseGateMarker(content);
  if (parsedGate) {
    return {
      stage,
      skill,
      artifacts: [relPath],
      presentArtifacts: [relPath],
      missingArtifacts: [],
      gate: parsedGate.status,
      reason: parsedGate.reason,
    };
  }

  return {
    stage,
    skill,
    artifacts: [relPath],
    presentArtifacts: [relPath],
    missingArtifacts: [],
    gate: 'PRESENT',
    reason: null,
  };
}

function evaluateSpecDocsStage(
  rootDir: string,
  tasksFile: { relPath: string; fullPath: string } | null,
): StatusStageReport {
  const expectedRelPaths = [
    'docs/specflow/02-prd.md',
    'docs/specflow/03-architecture.md',
    tasksFile ? tasksFile.relPath : 'docs/specflow/04-tasks.md',
  ];

  const presentArtifacts: string[] = [];
  const missingArtifacts: string[] = [];
  const openReasons: string[] = [];
  let hasPassGate = false;

  for (const relPath of expectedRelPaths) {
    const fullPath = path.join(rootDir, ...relPath.split('/'));
    const content = readUtf8Safe(fullPath);
    if (content === null) {
      missingArtifacts.push(relPath);
      continue;
    }

    presentArtifacts.push(relPath);
    const gate = parseGateMarker(content);
    if (gate?.status === 'OPEN') {
      const shortName = path.basename(relPath);
      openReasons.push(gate.reason ? `${shortName}: ${gate.reason}` : `${shortName}: GATE OPEN`);
    } else if (gate?.status === 'PASS') {
      hasPassGate = true;
    }
  }

  if (presentArtifacts.length === 0) {
    return {
      stage: '02',
      skill: 'spec-docs',
      artifacts: expectedRelPaths,
      presentArtifacts,
      missingArtifacts,
      gate: 'MISSING',
      reason: null,
    };
  }

  if (missingArtifacts.length > 0) {
    const missingNames = missingArtifacts.map((file) => path.basename(file)).join(', ');
    return {
      stage: '02',
      skill: 'spec-docs',
      artifacts: expectedRelPaths,
      presentArtifacts,
      missingArtifacts,
      gate: 'OPEN',
      reason: `Missing ${missingNames}`,
    };
  }

  if (openReasons.length > 0) {
    return {
      stage: '02',
      skill: 'spec-docs',
      artifacts: expectedRelPaths,
      presentArtifacts,
      missingArtifacts,
      gate: 'OPEN',
      reason: openReasons.join('; '),
    };
  }

  return {
    stage: '02',
    skill: 'spec-docs',
    artifacts: expectedRelPaths,
    presentArtifacts,
    missingArtifacts,
    gate: hasPassGate ? 'PASS' : 'PRESENT',
    reason: null,
  };
}

function evaluateBuildSliceStage(
  tasksFile: { relPath: string; fullPath: string } | null,
  tasks: TaskChecklistSummary,
): StatusStageReport {
  const artifactRel = tasksFile ? tasksFile.relPath : 'docs/specflow/04-tasks.md';
  if (!tasksFile) {
    return {
      stage: '05',
      skill: 'build-slice',
      artifacts: [artifactRel],
      presentArtifacts: [],
      missingArtifacts: [artifactRel],
      gate: 'MISSING',
      reason: null,
    };
  }

  if (tasks.total === 0) {
    return {
      stage: '05',
      skill: 'build-slice',
      artifacts: [artifactRel],
      presentArtifacts: [artifactRel],
      missingArtifacts: [],
      gate: 'PRESENT',
      reason: 'No task checkboxes found',
    };
  }

  if (tasks.remaining > 0) {
    return {
      stage: '05',
      skill: 'build-slice',
      artifacts: [artifactRel],
      presentArtifacts: [artifactRel],
      missingArtifacts: [],
      gate: 'OPEN',
      reason: `${tasks.remaining} of ${tasks.total} task(s) remaining`,
    };
  }

  return {
    stage: '05',
    skill: 'build-slice',
    artifacts: [artifactRel],
    presentArtifacts: [artifactRel],
    missingArtifacts: [],
    gate: 'PASS',
    reason: `All ${tasks.total}/${tasks.total} tasks completed`,
  };
}

function buildCommands(skill: string): { claude: string; codex: string; universal: string } {
  return {
    claude: `/${skill}`,
    codex: `$${skill}`,
    universal: `@${skill}`,
  };
}

function determineNextAction(
  stages: readonly StatusStageReport[],
  tasks: TaskChecklistSummary,
): StatusNextAction {
  const byStage = new Map<string, StatusStageReport>(stages.map((item) => [item.stage, item]));
  const s01 = byStage.get('01');
  const s02 = byStage.get('02');
  const s03 = byStage.get('03');
  const s04 = byStage.get('04');
  const s05 = byStage.get('05');
  const s06 = byStage.get('06');
  const s07 = byStage.get('07');
  const s08 = byStage.get('08');

  if (s01 && (s01.gate === 'MISSING' || s01.gate === 'OPEN')) {
    const reason =
      s01.gate === 'OPEN'
        ? `Resolve GATE: OPEN in docs/specflow/01-discovery.md${s01.reason ? ` (${s01.reason})` : ''}.`
        : 'Start root-cause discovery to lock docs/specflow/01-discovery.md before writing code.';
    return { skill: 'deep-discover', reason, commands: buildCommands('deep-discover') };
  }

  if (s02 && (s02.gate === 'MISSING' || s02.gate === 'OPEN')) {
    const reason =
      s02.gate === 'OPEN'
        ? `Complete specification docs (${s02.reason ?? 'GATE: OPEN'}).`
        : 'Generate 02-prd.md, 03-architecture.md, and 04-tasks.md from 01-discovery.md.';
    return { skill: 'spec-docs', reason, commands: buildCommands('spec-docs') };
  }

  if (s03 && s03.gate === 'OPEN') {
    return {
      skill: 'db-schema',
      reason: `Resolve GATE: OPEN in docs/specflow/05-db-schema.md${s03.reason ? ` (${s03.reason})` : ''}.`,
      commands: buildCommands('db-schema'),
    };
  }

  if (s04 && s04.gate === 'OPEN') {
    return {
      skill: 'ui-system',
      reason: `Resolve GATE: OPEN in docs/specflow/06-ui-system.md${s04.reason ? ` (${s04.reason})` : ''}.`,
      commands: buildCommands('ui-system'),
    };
  }

  const buildAlreadyProgressed =
    tasks.completed > 0 ||
    s05?.gate === 'PASS' ||
    (s06 !== undefined && s06.gate !== 'MISSING') ||
    (s07 !== undefined && s07.gate !== 'MISSING');

  if (!buildAlreadyProgressed) {
    if (s03 && s03.gate === 'MISSING') {
      return {
        skill: 'db-schema',
        reason: 'Design normalized database schema in docs/specflow/05-db-schema.md (skip to ui-system or build-slice if stateless).',
        commands: buildCommands('db-schema'),
      };
    }
    if (s04 && s04.gate === 'MISSING') {
      return {
        skill: 'ui-system',
        reason: 'Lock UI tokens and layout states in docs/specflow/06-ui-system.md (skip to build-slice if non-UI).',
        commands: buildCommands('ui-system'),
      };
    }
  }

  if (s05 && (s05.gate === 'MISSING' || s05.gate === 'OPEN')) {
    const reason =
      tasks.nextTask !== null
        ? `Implement next unchecked slice (${tasks.remaining} remaining): ${tasks.nextTask}`
        : 'Implement the next unchecked vertical slice from docs/specflow/04-tasks.md.';
    return { skill: 'build-slice', reason, commands: buildCommands('build-slice') };
  }

  if (s06 && (s06.gate === 'MISSING' || s06.gate === 'OPEN')) {
    const reason =
      s06.gate === 'OPEN'
        ? `Resolve GATE: OPEN findings in docs/specflow/07-security-report.md${s06.reason ? ` (${s06.reason})` : ''}.`
        : 'Run isolated STRIDE/OWASP security audit to produce docs/specflow/07-security-report.md.';
    return { skill: 'security-audit', reason, commands: buildCommands('security-audit') };
  }

  if (s07 && (s07.gate === 'MISSING' || s07.gate === 'OPEN')) {
    const reason =
      s07.gate === 'OPEN'
        ? `Resolve GATE: OPEN failures in docs/specflow/08-qa-checklist.md${s07.reason ? ` (${s07.reason})` : ''}.`
        : 'Verify every discovery edge case 1-to-1 to produce docs/specflow/08-qa-checklist.md.';
    return { skill: 'verify-qa', reason, commands: buildCommands('verify-qa') };
  }

  if (s08 && (s08.gate === 'MISSING' || s08.gate === 'OPEN')) {
    const reason =
      s08.gate === 'OPEN'
        ? `Resolve release gate blockers${s08.reason ? ` (${s08.reason})` : ''} before tagging.`
        : 'Run manual release gate (/ship-release) to prepare CHANGELOG.md and release checklist.';
    return { skill: 'ship-release', reason, commands: buildCommands('ship-release') };
  }

  return {
    skill: null,
    reason: 'All SpecFlow pipeline stages are complete with zero open gates.',
    commands: null,
  };
}

export function buildStatusReport(rootDir: string): StatusReport {
  const resolvedRoot = path.resolve(rootDir);
  const docsDir = path.join(resolvedRoot, 'docs', 'specflow');
  const docsDirExists = isDirectory(docsDir);
  const configuredAgents = detectConfiguredAgents(resolvedRoot);

  const tasksFile = resolveTasksFile(resolvedRoot);
  const tasksContent = tasksFile ? readUtf8Safe(tasksFile.fullPath) : null;
  const tasks: TaskChecklistSummary =
    tasksContent !== null && tasksFile !== null
      ? parseTaskCheckboxes(tasksContent, tasksFile.relPath)
      : {
          filePath: null,
          total: 0,
          completed: 0,
          remaining: 0,
          nextTask: null,
        };

  const stages: StatusStageReport[] = [
    evaluateSingleArtifactStage(resolvedRoot, '01', 'deep-discover', 'docs/specflow/01-discovery.md'),
    evaluateSpecDocsStage(resolvedRoot, tasksFile),
    evaluateSingleArtifactStage(resolvedRoot, '03', 'db-schema', 'docs/specflow/05-db-schema.md'),
    evaluateSingleArtifactStage(resolvedRoot, '04', 'ui-system', 'docs/specflow/06-ui-system.md'),
    evaluateBuildSliceStage(tasksFile, tasks),
    evaluateSingleArtifactStage(
      resolvedRoot,
      '06',
      'security-audit',
      'docs/specflow/07-security-report.md',
    ),
    evaluateSingleArtifactStage(
      resolvedRoot,
      '07',
      'verify-qa',
      'docs/specflow/08-qa-checklist.md',
    ),
    evaluateSingleArtifactStage(resolvedRoot, '08', 'ship-release', 'CHANGELOG.md'),
  ];

  const summary = {
    pass: stages.filter((s) => s.gate === 'PASS').length,
    open: stages.filter((s) => s.gate === 'OPEN').length,
    present: stages.filter((s) => s.gate === 'PRESENT').length,
    missing: stages.filter((s) => s.gate === 'MISSING').length,
    total: stages.length,
  };

  const nextAction = determineNextAction(stages, tasks);

  return {
    rootDir: resolvedRoot,
    docsDirExists,
    configuredAgents,
    stages,
    tasks,
    summary,
    nextAction,
  };
}

function padRight(value: string, width: number): string {
  return value.length >= width ? value : `${value}${' '.repeat(width - value.length)}`;
}

function formatGateBadge(gate: StageGateStatus): string {
  const padded = padRight(gate, 9);
  switch (gate) {
    case 'PASS':
      return pc.green(padded);
    case 'OPEN':
      return pc.yellow(padded);
    case 'PRESENT':
      return pc.cyan(padded);
    case 'MISSING':
      return pc.dim(padded);
  }
}

function formatPrimaryArtifact(stage: StatusStageReport): string {
  if (stage.stage === '02') {
    return `${stage.presentArtifacts.length}/${stage.artifacts.length} spec docs`;
  }
  return stage.artifacts[0] ?? '-';
}

function formatTriggerHint(
  commands: { claude: string; codex: string; universal: string },
  configuredAgents: readonly AgentTarget[],
): string {
  if (configuredAgents.length === 0) {
    return `${commands.claude}  |  ${commands.codex}  |  ${commands.universal}`;
  }

  const parts: string[] = [];
  if (configuredAgents.includes('claude')) {
    parts.push(commands.claude);
  }
  if (configuredAgents.includes('codex')) {
    parts.push(commands.codex);
  }
  if (configuredAgents.includes('universal')) {
    parts.push(commands.universal);
  }
  return parts.join('  |  ');
}

export async function runStatus(options: StatusCommandOptions = {}): Promise<number> {
  const rootDir = path.resolve(options.cwd ?? process.cwd());
  const report = buildStatusReport(rootDir);

  if (options.json === true) {
    console.log(JSON.stringify(report, null, 2));
    return 0;
  }

  console.log(pc.bold('\nSpecFlow Pipeline Status\n'));

  if (!report.docsDirExists) {
    console.log(
      pc.dim('No docs/specflow/ directory found yet. Run /deep-discover to lock your first spec.\n'),
    );
  }

  console.log(
    pc.dim(
      `${padRight('STAGE', 7)}${padRight('SKILL', 17)}${padRight('GATE', 10)}${padRight('ARTIFACT', 38)}NOTES`,
    ),
  );
  console.log(pc.dim('-'.repeat(102)));

  for (const stage of report.stages) {
    const artifactLabel = formatPrimaryArtifact(stage);
    const artifactCell = padRight(
      artifactLabel.length > 36 ? `${artifactLabel.slice(0, 33)}...` : artifactLabel,
      38,
    );
    const noteCell = stage.reason ? pc.dim(stage.reason) : pc.dim('-');

    console.log(
      `${pc.cyan(padRight(stage.stage, 7))}${pc.bold(padRight(stage.skill, 17))}${formatGateBadge(stage.gate)} ${artifactCell}${noteCell}`,
    );
  }

  console.log(
    `\nSummary: ${pc.green(`${report.summary.pass} PASS`)}, ${pc.yellow(`${report.summary.open} OPEN`)}, ${pc.cyan(`${report.summary.present} PRESENT`)}, ${pc.dim(`${report.summary.missing} MISSING`)}`,
  );

  if (report.tasks.filePath !== null) {
    console.log(
      `Tasks (${pc.dim(report.tasks.filePath)}): ${pc.green(`${report.tasks.completed}/${report.tasks.total} done`)}, ${report.tasks.remaining > 0 ? pc.yellow(`${report.tasks.remaining} open`) : pc.green('0 open')}`,
    );
  }

  if (report.nextAction.commands !== null && report.nextAction.skill !== null) {
    const triggerText = formatTriggerHint(report.nextAction.commands, report.configuredAgents);
    console.log(`\nNext step: ${pc.bold(pc.green(triggerText))}`);
    console.log(`           ${pc.dim(report.nextAction.reason)}`);
    if (report.configuredAgents.length === 0) {
      console.log(
        pc.dim('           Tip: run "npx @alfifauzan/specflow init" first to install SpecFlow skills.'),
      );
    }
  } else {
    console.log(`\n${pc.green(report.nextAction.reason)}`);
  }

  console.log('');
  return 0;
}
