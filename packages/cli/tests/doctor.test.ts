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

describe('specflow doctor (all 7 audit checks)', () => {
  it('passes all 7 checks cleanly with zero warnings after default init', async () => {
    vi.spyOn(console, 'log').mockImplementation(() => undefined);
    const dir = makeTempDir();

    const initCode = await runInit({ yes: true, cwd: dir });
    expect(initCode).toBe(0);

    const report = buildDoctorReport(dir, true);
    expect(report.checks).toHaveLength(7);
    expect(report.summary).toEqual({ pass: 7, warn: 0, fail: 0 });
    expect(report.ok).toBe(true);

    const exitCode = await runDoctor({ strict: true, cwd: dir });
    expect(exitCode).toBe(0);
  });

  it('fails frontmatter and negative-trigger checks on an empty uninitialized repo', () => {
    const dir = makeTempDir();
    const checks = evaluateDoctorChecks(dir);
    expect(checks).toHaveLength(7);

    const byId = Object.fromEntries(checks.map((c) => [c.id, c]));
    expect(byId['frontmatter']?.status).toBe('FAIL');
    expect(byId['negative-triggers']?.status).toBe('FAIL');
    expect(byId['line-limit']?.status).toBe('WARN');
    expect(byId['claude-md-import']?.status).toBe('WARN');
    expect(byId['claude-secret-deny']?.status).toBe('WARN');
    expect(byId['codex-sandbox']?.status).toBe('WARN');
    expect(byId['ship-release-lock']?.status).toBe('WARN');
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
});
