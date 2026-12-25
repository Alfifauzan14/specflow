import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { runInit } from '../src/commands/init.js';
import { buildDoctorReport, evaluateDoctorChecks, runDoctor } from '../src/commands/doctor.js';

const tempDirs: string[] = [];

function makeTempDir(): string {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'specflow-doctor-test-'));
  tempDirs.push(dir);
  return dir;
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

describe('specflow doctor (8 audit checks including spec quality)', () => {
  it('passes all 8 checks cleanly with zero warnings after default init', async () => {
    vi.spyOn(console, 'log').mockImplementation(() => undefined);
    const dir = makeTempDir();

    const initCode = await runInit({ yes: true, cwd: dir });
    expect(initCode).toBe(0);

    const report = buildDoctorReport(dir, true);
    expect(report.checks).toHaveLength(8);
    expect(report.summary).toEqual({ pass: 8, warn: 0, fail: 0 });
    expect(report.ok).toBe(true);

    const exitCode = await runDoctor({ strict: true, cwd: dir });
    expect(exitCode).toBe(0);
  });

  it('fails frontmatter and negative-trigger checks on an empty uninitialized repo', () => {
    const dir = makeTempDir();
    const checks = evaluateDoctorChecks(dir);
    expect(checks).toHaveLength(8);

    const byId = Object.fromEntries(checks.map((c) => [c.id, c]));
    expect(byId['frontmatter']?.status).toBe('FAIL');
    expect(byId['negative-triggers']?.status).toBe('FAIL');
    expect(byId['line-limit']?.status).toBe('WARN');
    expect(byId['claude-md-import']?.status).toBe('WARN');
    expect(byId['claude-secret-deny']?.status).toBe('WARN');
    expect(byId['codex-sandbox']?.status).toBe('WARN');
    expect(byId['ship-release-lock']?.status).toBe('WARN');
    expect(byId['spec-quality']?.status).toBe('PASS');
  });

  it('detects missing negative triggers, oversized SKILL.md (>= 500 lines), and unlocked ship-release', async () => {
    vi.spyOn(console, 'log').mockImplementation(() => undefined);
    const dir = makeTempDir();
    await runInit({ yes: true, cwd: dir });

    // Break negative trigger on db-schema
    const dbSchemaPath = path.join(dir, '.claude', 'skills', 'db-schema', 'SKILL.md');
    fs.writeFileSync(
      dbSchemaPath,
      '---\nname: db-schema\ndescription: Designs database tables without a negative trigger.\n---\n# DB\n',
      'utf8',
    );

    // Exceed 500-line cap on ui-system
    const uiSystemPath = path.join(dir, '.agents', 'skills', 'ui-system', 'SKILL.md');
    const oversizedLines = Array.from({ length: 505 }, (_, i) => `Line ${i + 1}`).join('\n');
    fs.writeFileSync(
      uiSystemPath,
      `---\nname: ui-system\ndescription: UI system skill. Do not use for backend APIs.\n---\n${oversizedLines}\n`,
      'utf8',
    );

    // Remove disable-model-invocation from ship-release
    const shipPath = path.join(dir, '.claude', 'skills', 'ship-release', 'SKILL.md');
    fs.writeFileSync(
      shipPath,
      '---\nname: ship-release\ndescription: Manual release gate. Do not use for regular coding.\n---\n# Release\n',
      'utf8',
    );

    const byId = Object.fromEntries(evaluateDoctorChecks(dir).map((c) => [c.id, c]));
    expect(byId['negative-triggers']?.status).toBe('FAIL');
    expect(byId['line-limit']?.status).toBe('FAIL');
    expect(byId['ship-release-lock']?.status).toBe('FAIL');
  });

  it('detects missing @AGENTS.md import, malformed .claude/settings.json, and unsafe Codex sandbox', async () => {
    vi.spyOn(console, 'log').mockImplementation(() => undefined);
    const dir = makeTempDir();
    await runInit({ yes: true, cwd: dir });

    fs.writeFileSync(path.join(dir, 'CLAUDE.md'), '# Missing import\n', 'utf8');
    fs.writeFileSync(path.join(dir, '.claude', 'settings.json'), '{ invalid json', 'utf8');
    fs.writeFileSync(
      path.join(dir, '.codex', 'config.toml'),
      'sandbox_mode = "danger-full-access"\n',
      'utf8',
    );

    const byId = Object.fromEntries(evaluateDoctorChecks(dir).map((c) => [c.id, c]));
    expect(byId['claude-md-import']?.status).toBe('FAIL');
    expect(byId['claude-secret-deny']?.status).toBe('FAIL');
    expect(byId['codex-sandbox']?.status).toBe('FAIL');

    const exitCode = await runDoctor({ cwd: dir });
    expect(exitCode).toBe(1);
  });

  it('returns exit 0 without --strict and exit 1 with --strict when guardrails are skipped', async () => {
    vi.spyOn(console, 'log').mockImplementation(() => undefined);
    const dir = makeTempDir();
    await runInit({ yes: true, noGuardrails: true, cwd: dir });

    const nonStrictExit = await runDoctor({ strict: false, cwd: dir });
    expect(nonStrictExit).toBe(0);

    const strictExit = await runDoctor({ strict: true, cwd: dir });
    expect(strictExit).toBe(1);
  });

  it('passes spec-quality when docs/specflow/ specs are clean and concrete', async () => {
    vi.spyOn(console, 'log').mockImplementation(() => undefined);
    const dir = makeTempDir();
    await runInit({ yes: true, cwd: dir });

    const specsDir = path.join(dir, 'docs', 'specflow');
    fs.mkdirSync(specsDir, { recursive: true });
    fs.writeFileSync(
      path.join(specsDir, '01-discovery.md'),
      '# 01 — Discovery\n\nLocked spec with concrete invariants and zero filler.\n\nGATE: PASS\n',
      'utf8',
    );

    const report = buildDoctorReport(dir, true);
    const qualityCheck = report.checks.find((c) => c.id === 'spec-quality');
    expect(qualityCheck?.status).toBe('PASS');
    expect(report.ok).toBe(true);
  });

  it('flags unresolved placeholders (TODO, TBD, Lorem ipsum) in docs/specflow/ under --strict', async () => {
    vi.spyOn(console, 'log').mockImplementation(() => undefined);
    const dir = makeTempDir();
    await runInit({ yes: true, cwd: dir });

    const specsDir = path.join(dir, 'docs', 'specflow');
    fs.mkdirSync(specsDir, { recursive: true });
    fs.writeFileSync(
      path.join(specsDir, '02-prd.md'),
      '# PRD\n\n- Auth flow: TBD\n- Copy block: Lorem ipsum dolor sit amet\n- Metrics: TODO fill later\n',
      'utf8',
    );

    const report = buildDoctorReport(dir, true);
    const qualityCheck = report.checks.find((c) => c.id === 'spec-quality');
    expect(qualityCheck?.status).toBe('WARN');
    expect(qualityCheck?.details).toContain('docs/specflow/02-prd.md:3');
    expect(qualityCheck?.details).toContain('TBD');
    expect(qualityCheck?.details).toContain('Lorem ipsum');
    expect(qualityCheck?.details).toContain('TODO');

    const strictExit = await runDoctor({ strict: true, cwd: dir });
    expect(strictExit).toBe(1);
  });

  it('flags AI-slop buzzwords in docs/specflow/ under --strict', async () => {
    vi.spyOn(console, 'log').mockImplementation(() => undefined);
    const dir = makeTempDir();
    await runInit({ yes: true, cwd: dir });

    const specsDir = path.join(dir, 'docs', 'specflow');
    fs.mkdirSync(specsDir, { recursive: true });
    fs.writeFileSync(
      path.join(specsDir, '06-ui-system.md'),
      '# UI System\n\nHeadline: Unleash a revolutionary workflow with seamless synergy.\n',
      'utf8',
    );

    const report = buildDoctorReport(dir, true);
    const qualityCheck = report.checks.find((c) => c.id === 'spec-quality');
    expect(qualityCheck?.status).toBe('WARN');
    expect(qualityCheck?.details).toContain('docs/specflow/06-ui-system.md:3');
    expect(qualityCheck?.details).toContain('buzzword');

    const strictExit = await runDoctor({ strict: true, cwd: dir });
    expect(strictExit).toBe(1);
  });

  it('passes doctor --strict on a single-agent --target antigravity workspace without .claude/ or .codex/ clutter', async () => {
    vi.spyOn(console, 'log').mockImplementation(() => undefined);
    const dir = makeTempDir();

    const initCode = await runInit({ yes: true, target: 'antigravity', cwd: dir });
    expect(initCode).toBe(0);
    expect(fs.existsSync(path.join(dir, '.agents', 'skills', 'deep-discover', 'SKILL.md'))).toBe(true);
    expect(fs.existsSync(path.join(dir, 'AGENTS.md'))).toBe(true);
    expect(fs.existsSync(path.join(dir, '.claude'))).toBe(false);
    expect(fs.existsSync(path.join(dir, 'CLAUDE.md'))).toBe(false);
    expect(fs.existsSync(path.join(dir, '.codex'))).toBe(false);

    const report = buildDoctorReport(dir, true);
    expect(report.summary).toEqual({ pass: 8, warn: 0, fail: 0 });
    expect(report.ok).toBe(true);
    expect(await runDoctor({ strict: true, cwd: dir })).toBe(0);
  });

  it('passes doctor --strict on --target claude with guardrails and fails --strict when --no-guardrails omits settings.json', async () => {
    vi.spyOn(console, 'log').mockImplementation(() => undefined);

    const dirSafe = makeTempDir();
    expect(await runInit({ yes: true, target: 'claude', cwd: dirSafe })).toBe(0);
    expect(fs.existsSync(path.join(dirSafe, '.codex'))).toBe(false);
    expect(buildDoctorReport(dirSafe, true).ok).toBe(true);
    expect(await runDoctor({ strict: true, cwd: dirSafe })).toBe(0);

    const dirNoGuardrails = makeTempDir();
    expect(
      await runInit({ yes: true, target: 'claude', noGuardrails: true, cwd: dirNoGuardrails }),
    ).toBe(0);
    const report = buildDoctorReport(dirNoGuardrails, true);
    expect(report.checks.find((c) => c.id === 'claude-secret-deny')?.status).toBe('WARN');
    expect(await runDoctor({ strict: true, cwd: dirNoGuardrails })).toBe(1);
  });
});
