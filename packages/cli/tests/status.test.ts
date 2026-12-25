import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { runInit } from '../src/commands/init.js';
import {
  buildStatusReport,
  parseGateMarker,
  parseTaskCheckboxes,
  runStatus,
} from '../src/commands/status.js';
import type { StatusReport } from '../src/commands/status.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const CLI_DIST_BIN = path.resolve(__dirname, '../dist/index.js');

const tempDirs: string[] = [];

function makeTempDir(): string {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'specflow-status-test-'));
  tempDirs.push(dir);
  return dir;
}

function writeSpecFile(rootDir: string, relPath: string, content: string): void {
  const fullPath = path.join(rootDir, ...relPath.split('/'));
  fs.mkdirSync(path.dirname(fullPath), { recursive: true });
  fs.writeFileSync(fullPath, content, 'utf8');
}

afterEach(() => {
  vi.restoreAllMocks();
  while (tempDirs.length > 0) {
    const dir = tempDirs.pop();
    if (dir && fs.existsSync(dir)) {
      fs.rmSync(dir, { recursive: true, force: true });
    }
  }
});

describe('specflow status parsers', () => {
  it('parses terminal GATE markers accurately and ignores inline prose mentions', () => {
    expect(parseGateMarker('Some doc ending in `GATE: PASS` inside prose.')).toBeNull();
    expect(parseGateMarker('# Discovery\n\nGATE: PASS\n')).toEqual({
      status: 'PASS',
      reason: null,
    });
    expect(parseGateMarker('**GATE: PASS**\n')).toEqual({
      status: 'PASS',
      reason: null,
    });
    expect(parseGateMarker('GATE: OPEN (SEC-001 Critical IDOR)\n')).toEqual({
      status: 'OPEN',
      reason: 'SEC-001 Critical IDOR',
    });
    expect(parseGateMarker('GATE: OPEN - 2 failing unit tests\n')).toEqual({
      status: 'OPEN',
      reason: '2 failing unit tests',
    });
    expect(parseGateMarker('GATE: OPEN ()\n')).toEqual({
      status: 'OPEN',
      reason: null,
    });

    // Extracts the LAST gate marker when an earlier section had OPEN and final verdict is PASS
    const multiGate = [
      '# Security Report',
      'Initial pass:',
      'GATE: OPEN (unresolved IDOR)',
      'After remediation:',
      'GATE: PASS',
    ].join('\n');
    expect(parseGateMarker(multiGate)).toEqual({
      status: 'PASS',
      reason: null,
    });
  });

  it('counts completed and remaining task checkboxes while ignoring fenced code blocks', () => {
    const markdown = [
      '# 04 — Tasks',
      '',
      '- [x] **T1.1 Setup schema:** Create initial migration',
      '* [X] **T1.2 Seed fixtures:** Add deterministic test fixtures',
      '- [ ] **T1.3 Build webhook endpoint:** Verify HMAC signatures',
      '- [ ] **T1.4 Add reconciliation worker:** Idempotent credit append',
      '',
      '```markdown',
      '- [ ] Example checkbox inside code fence must be ignored',
      '- [x] Another ignored example',
      '```',
    ].join('\n');

    const summary = parseTaskCheckboxes(markdown, 'docs/specflow/04-tasks.md');
    expect(summary).toEqual({
      filePath: 'docs/specflow/04-tasks.md',
      total: 4,
      completed: 2,
      remaining: 2,
      nextTask: 'T1.3 Build webhook endpoint',
    });
  });
});

describe('specflow status command', () => {
  it('reports all 8 stages MISSING and recommends deep-discover on an empty repo', async () => {
    const logSpy = vi.spyOn(console, 'log').mockImplementation(() => undefined);
    const dir = makeTempDir();

    const report = buildStatusReport(dir);
    expect(report.docsDirExists).toBe(false);
    expect(report.stages).toHaveLength(8);
    expect(report.summary).toEqual({ pass: 0, open: 0, present: 0, missing: 8, total: 8 });
    expect(report.nextAction.skill).toBe('deep-discover');
    expect(report.nextAction.commands?.claude).toBe('/deep-discover');

    const code = await runStatus({ cwd: dir });
    expect(code).toBe(0);
    const printed = logSpy.mock.calls.map((call) => String(call[0] ?? '')).join('\n');
    expect(printed).toContain('SpecFlow Pipeline Status');
    expect(printed).toContain('/deep-discover');
  });

  it('handles a non-directory docs/specflow file gracefully without crashing', async () => {
    vi.spyOn(console, 'log').mockImplementation(() => undefined);
    const dir = makeTempDir();
    writeSpecFile(dir, 'docs/specflow', 'not a directory');

    const report = buildStatusReport(dir);
    expect(report.docsDirExists).toBe(false);
    expect(report.summary.missing).toBe(8);
    expect(await runStatus({ cwd: dir })).toBe(0);
  });

  it('blocks progression and recommends fixing a GATE: OPEN artifact', () => {
    const dir = makeTempDir();
    writeSpecFile(
      dir,
      'docs/specflow/01-discovery.md',
      '# 01 — Discovery\n\nGATE: OPEN (missing RBAC matrix)\n',
    );

    const report = buildStatusReport(dir);
    expect(report.docsDirExists).toBe(true);
    expect(report.stages[0]?.gate).toBe('OPEN');
    expect(report.stages[0]?.reason).toBe('missing RBAC matrix');
    expect(report.nextAction.skill).toBe('deep-discover');
    expect(report.nextAction.reason).toContain('missing RBAC matrix');
  });

  it('detects partial spec-docs artifacts and tracks unchecked tasks cleanly', () => {
    const dir = makeTempDir();
    writeSpecFile(dir, 'docs/specflow/01-discovery.md', '# Discovery\n\nGATE: PASS\n');
    writeSpecFile(dir, 'docs/specflow/02-prd.md', '# PRD\n\nGATE: PASS\n');

    const partialReport = buildStatusReport(dir);
    expect(partialReport.stages[1]?.gate).toBe('OPEN');
    expect(partialReport.stages[1]?.reason).toContain('03-architecture.md');
    expect(partialReport.stages[1]?.reason).toContain('04-tasks.md');
    expect(partialReport.nextAction.skill).toBe('spec-docs');

    // Add remaining spec-docs with 0/2 tasks done -> suggests db-schema (stage 03)
    writeSpecFile(dir, 'docs/specflow/03-architecture.md', '# Architecture\n\nGATE: PASS\n');
    writeSpecFile(
      dir,
      'docs/specflow/04-tasks.md',
      '# Tasks\n\n- [ ] T1.1 First slice\n- [ ] T1.2 Second slice\n\nGATE: PASS\n',
    );

    const readyForDesign = buildStatusReport(dir);
    expect(readyForDesign.stages[1]?.gate).toBe('PASS');
    expect(readyForDesign.stages[4]?.gate).toBe('OPEN');
    expect(readyForDesign.tasks.completed).toBe(0);
    expect(readyForDesign.tasks.remaining).toBe(2);
    expect(readyForDesign.nextAction.skill).toBe('db-schema');

    // Once build progresses (1/2 done) without db/ui files, smartly recommends build-slice
    writeSpecFile(
      dir,
      'docs/specflow/04-tasks.md',
      '# Tasks\n\n- [x] T1.1 First slice\n- [ ] T1.2 Second slice\n\nGATE: PASS\n',
    );

    const midBuild = buildStatusReport(dir);
    expect(midBuild.tasks.completed).toBe(1);
    expect(midBuild.tasks.remaining).toBe(1);
    expect(midBuild.tasks.nextTask).toBe('T1.2 Second slice');
    expect(midBuild.nextAction.skill).toBe('build-slice');
    expect(midBuild.nextAction.reason).toContain('T1.2 Second slice');
  });

  it('supports 04-tasks-and-oss-roadmap.md fallback and tracks security/QA/release gates', () => {
    const dir = makeTempDir();
    writeSpecFile(dir, 'docs/specflow/01-discovery.md', '# Discovery\n\nGATE: PASS\n');
    writeSpecFile(dir, 'docs/specflow/02-prd.md', '# PRD\n\nGATE: PASS\n');
    writeSpecFile(dir, 'docs/specflow/03-architecture.md', '# Arch\n\nGATE: PASS\n');
    writeSpecFile(
      dir,
      'docs/specflow/04-tasks-and-oss-roadmap.md',
      '# Roadmap\n\n* [x] **T1.1 Core:** Done\n* [x] **T1.2 Tests:** Done\n',
    );
    writeSpecFile(dir, 'docs/specflow/05-db-schema.md', '# DB\n\nGATE: PASS\n');
    writeSpecFile(dir, 'docs/specflow/06-ui-system.md', '# UI\n\nGATE: PASS\n');

    // All build tasks complete -> recommends security-audit
    const beforeSecurity = buildStatusReport(dir);
    expect(beforeSecurity.tasks.filePath).toBe('docs/specflow/04-tasks-and-oss-roadmap.md');
    expect(beforeSecurity.stages[4]?.gate).toBe('PASS');
    expect(beforeSecurity.nextAction.skill).toBe('security-audit');

    // Security report with GATE: OPEN blocks verify-qa
    writeSpecFile(
      dir,
      'docs/specflow/07-security-report.md',
      '# Security\n\nGATE: OPEN (1 Critical IDOR finding)\n',
    );
    const blockedSecurity = buildStatusReport(dir);
    expect(blockedSecurity.stages[5]?.gate).toBe('OPEN');
    expect(blockedSecurity.nextAction.skill).toBe('security-audit');
    expect(blockedSecurity.nextAction.reason).toContain('1 Critical IDOR finding');

    // Security PASS -> recommends verify-qa
    writeSpecFile(dir, 'docs/specflow/07-security-report.md', '# Security\n\nGATE: PASS\n');
    expect(buildStatusReport(dir).nextAction.skill).toBe('verify-qa');

    // QA PASS -> recommends ship-release
    writeSpecFile(dir, 'docs/specflow/08-qa-checklist.md', '# QA\n\nGATE: PASS\n');
    expect(buildStatusReport(dir).nextAction.skill).toBe('ship-release');

    // CHANGELOG.md present -> pipeline complete
    writeSpecFile(dir, 'CHANGELOG.md', '# Changelog\n\n## [0.1.0] - 2026-12-24\n- Initial release\n');
    const completeReport = buildStatusReport(dir);
    expect(completeReport.stages[7]?.gate).toBe('PRESENT');
    expect(completeReport.nextAction.skill).toBeNull();
    expect(completeReport.nextAction.commands).toBeNull();
  });

  it('outputs valid structured JSON with --json and respects configured agents', async () => {
    const logSpy = vi.spyOn(console, 'log').mockImplementation(() => undefined);
    const dir = makeTempDir();

    await runInit({ yes: true, agents: 'claude', cwd: dir });
    logSpy.mockClear();

    const code = await runStatus({ json: true, cwd: dir });
    expect(code).toBe(0);
    expect(logSpy).toHaveBeenCalledTimes(1);

    const parsed = JSON.parse(String(logSpy.mock.calls[0]?.[0] ?? '{}')) as StatusReport;
    expect(parsed.configuredAgents).toContain('claude');
    expect(parsed.stages).toHaveLength(8);
    expect(parsed.nextAction.skill).toBe('deep-discover');
  });

  it('executes built CLI binary "specflow status --json" cleanly in an isolated temp folder', () => {
    if (!fs.existsSync(CLI_DIST_BIN)) {
      return;
    }

    const dir = makeTempDir();
    writeSpecFile(dir, 'docs/specflow/01-discovery.md', '# Discovery\n\nGATE: PASS\n');

    const jsonOut = execFileSync(process.execPath, [CLI_DIST_BIN, 'status', '--json'], {
      cwd: dir,
      encoding: 'utf8',
    });
    const parsed = JSON.parse(jsonOut) as StatusReport;
    expect(parsed.docsDirExists).toBe(true);
    expect(parsed.stages[0]?.gate).toBe('PASS');
    expect(parsed.nextAction.skill).toBe('spec-docs');
  });

  it('covers GATE: OPEN across stages 02, 03, 04, 07, 08, empty tasks file, and complete text output', async () => {
    const logSpy = vi.spyOn(console, 'log').mockImplementation(() => undefined);
    const dir = makeTempDir();
    await runInit({ yes: true, cwd: dir });

    writeSpecFile(dir, 'docs/specflow/01-discovery.md', '# Discovery\n\nGATE: PASS\n');
    writeSpecFile(dir, 'docs/specflow/02-prd.md', '# PRD\n\nGATE: OPEN (missing KPIs)\n');
    writeSpecFile(dir, 'docs/specflow/03-architecture.md', '# Arch\n\nGATE: PASS\n');
    writeSpecFile(dir, 'docs/specflow/04-tasks.md', '# Tasks\n\nNo checkboxes yet.\n');

    const prdOpen = buildStatusReport(dir);
    expect(prdOpen.stages[1]?.gate).toBe('OPEN');
    expect(prdOpen.stages[4]?.gate).toBe('PRESENT');
    expect(prdOpen.nextAction.skill).toBe('spec-docs');

    // Fix PRD -> db-schema OPEN
    writeSpecFile(dir, 'docs/specflow/02-prd.md', '# PRD\n\nGATE: PASS\n');
    writeSpecFile(dir, 'docs/specflow/05-db-schema.md', '# DB\n\nGATE: OPEN (missing index)\n');
    expect(buildStatusReport(dir).nextAction.skill).toBe('db-schema');

    // Fix db-schema -> missing ui-system recommended
    writeSpecFile(dir, 'docs/specflow/05-db-schema.md', '# DB\n\nGATE: PASS\n');
    expect(buildStatusReport(dir).nextAction.skill).toBe('ui-system');

    // ui-system OPEN
    writeSpecFile(dir, 'docs/specflow/06-ui-system.md', '# UI\n\nGATE: OPEN (390px overflow)\n');
    expect(buildStatusReport(dir).nextAction.skill).toBe('ui-system');

    // Complete 04-tasks, 06-ui-system, 07-security-report -> 08-qa-checklist OPEN
    writeSpecFile(dir, 'docs/specflow/06-ui-system.md', '# UI\n\nGATE: PASS\n');
    writeSpecFile(dir, 'docs/specflow/04-tasks.md', '# Tasks\n\n- [x] T1 Done\n');
    writeSpecFile(dir, 'docs/specflow/07-security-report.md', '# Security\n\nGATE: PASS\n');
    writeSpecFile(dir, 'docs/specflow/08-qa-checklist.md', '# QA\n\nGATE: OPEN (browser gap)\n');
    expect(buildStatusReport(dir).nextAction.skill).toBe('verify-qa');

    // Fix QA -> CHANGELOG.md OPEN
    writeSpecFile(dir, 'docs/specflow/08-qa-checklist.md', '# QA\n\nGATE: PASS\n');
    writeSpecFile(dir, 'CHANGELOG.md', '# Changelog\n\nGATE: OPEN (tag pending)\n');
    expect(buildStatusReport(dir).nextAction.skill).toBe('ship-release');

    // Complete pipeline text rendering
    writeSpecFile(dir, 'CHANGELOG.md', '# Changelog\n\nGATE: PASS\n');
    logSpy.mockClear();
    expect(await runStatus({ cwd: dir })).toBe(0);
    const printed = logSpy.mock.calls.map((c) => String(c[0] ?? '')).join('\n');
    expect(printed).toContain('All SpecFlow pipeline stages are complete');
  });
});
