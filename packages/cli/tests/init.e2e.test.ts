import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { assertValidSkillId, isValidSkillId } from '../src/core/catalog.js';
import { detectProject } from '../src/core/detector.js';
import { runInit } from '../src/commands/init.js';
import { runAdd } from '../src/commands/add.js';
import { collectSkillList } from '../src/commands/list.js';
import { runDoctor } from '../src/commands/doctor.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const CLI_DIST_BIN = path.resolve(__dirname, '../dist/index.js');

const tempDirs: string[] = [];

function makeTempDir(): string {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'specflow-e2e-test-'));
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

describe('SpecFlow CLI E2E workflows', () => {
  it('initializes a fresh repository with all 8 skills, references, rules, and guardrails', async () => {
    vi.spyOn(console, 'log').mockImplementation(() => undefined);
    const dir = makeTempDir();
    fs.writeFileSync(
      path.join(dir, 'package.json'),
      JSON.stringify({ name: 'sample-app', devDependencies: { typescript: '^5.0.0' } }),
      'utf8',
    );

    const detection = detectProject(dir);
    expect(detection.stacks).toContain('Node.js');
    expect(detection.stacks).toContain('TypeScript');

    const code = await runInit({ yes: true, cwd: dir });
    expect(code).toBe(0);

    // Both agent directories receive all 8 canonical skills + nested references/ banks
    expect(fs.existsSync(path.join(dir, '.claude', 'skills', 'deep-discover', 'SKILL.md'))).toBe(true);
    expect(
      fs.existsSync(
        path.join(dir, '.claude', 'skills', 'deep-discover', 'references', 'question-bank.md'),
      ),
    ).toBe(true);
    expect(
      fs.existsSync(
        path.join(dir, '.claude', 'skills', 'spec-docs', 'references', 'adr-and-slice-patterns.md'),
      ),
    ).toBe(true);
    expect(
      fs.existsSync(
        path.join(dir, '.claude', 'skills', 'db-schema', 'references', 'schema-hard-gates.md'),
      ),
    ).toBe(true);
    expect(
      fs.existsSync(
        path.join(dir, '.claude', 'skills', 'ui-system', 'references', 'anti-slop-ui.md'),
      ),
    ).toBe(true);
    expect(
      fs.existsSync(
        path.join(dir, '.claude', 'skills', 'ui-system', 'references', 'layout-gate.md'),
      ),
    ).toBe(true);
    expect(
      fs.existsSync(
        path.join(dir, '.agents', 'skills', 'build-slice', 'references', 'slice-execution-checklist.md'),
      ),
    ).toBe(true);
    expect(
      fs.existsSync(
        path.join(dir, '.agents', 'skills', 'security-audit', 'references', 'owasp-stride.md'),
      ),
    ).toBe(true);
    expect(
      fs.existsSync(
        path.join(dir, '.agents', 'skills', 'verify-qa', 'references', 'edge-case-matrix.md'),
      ),
    ).toBe(true);
    expect(
      fs.existsSync(
        path.join(dir, '.agents', 'skills', 'ship-release', 'references', 'release-gate-checklist.md'),
      ),
    ).toBe(true);
    expect(fs.existsSync(path.join(dir, '.agents', 'skills', 'ship-release', 'SKILL.md'))).toBe(true);
    expect(fs.existsSync(path.join(dir, '.claude', 'skills', 'change-spec', 'SKILL.md'))).toBe(true);
    expect(
      fs.existsSync(
        path.join(
          dir,
          '.claude',
          'skills',
          'change-spec',
          'references',
          'impact-propagation-checklist.md',
        ),
      ),
    ).toBe(true);
    expect(fs.existsSync(path.join(dir, '.agents', 'skills', 'change-spec', 'SKILL.md'))).toBe(true);
    expect(fs.existsSync(path.join(dir, 'AGENTS.md'))).toBe(true);
    expect(fs.existsSync(path.join(dir, 'CLAUDE.md'))).toBe(true);
    expect(fs.existsSync(path.join(dir, '.claude', 'settings.json'))).toBe(true);
    expect(fs.existsSync(path.join(dir, '.codex', 'config.toml'))).toBe(true);

    const listed = collectSkillList(dir);
    expect(listed).toHaveLength(9);
    expect(listed.filter((item) => item.role === 'core')).toHaveLength(8);
    expect(listed.every((item) => item.installed)).toBe(true);
    expect(listed.find((item) => item.name === 'security-audit')?.flags).toContain('context: fork');
    expect(listed.find((item) => item.name === 'ship-release')?.flags).toContain('manual-only');
    expect(listed.find((item) => item.name === 'change-spec')?.role).toBe('companion');
    expect(listed.find((item) => item.name === 'change-spec')?.flags).toContain('companion');

    const doctorExit = await runDoctor({ strict: true, cwd: dir });
    expect(doctorExit).toBe(0);
  });

  it('supports --dry-run without creating any files or directories', async () => {
    vi.spyOn(console, 'log').mockImplementation(() => undefined);
    const dir = makeTempDir();

    const code = await runInit({ yes: true, dryRun: true, cwd: dir });
    expect(code).toBe(0);
    expect(fs.readdirSync(dir)).toEqual([]);
  });

  it('preserves existing custom CLAUDE.md and malformed .claude/settings.json safely during init', async () => {
    vi.spyOn(console, 'log').mockImplementation(() => undefined);
    const dir = makeTempDir();

    const customClaude = '# Existing Team Claude Rules\n\nNever modify billing tables directly.\n';
    fs.writeFileSync(path.join(dir, 'CLAUDE.md'), customClaude, 'utf8');

    const settingsPath = path.join(dir, '.claude', 'settings.json');
    fs.mkdirSync(path.dirname(settingsPath), { recursive: true });
    const brokenSettings = '{ "permissions": [ BROKEN ';
    fs.writeFileSync(settingsPath, brokenSettings, 'utf8');

    const code = await runInit({ yes: true, agents: 'claude', cwd: dir });
    expect(code).toBe(0);

    const updatedClaude = fs.readFileSync(path.join(dir, 'CLAUDE.md'), 'utf8');
    expect(updatedClaude).toContain('@AGENTS.md');
    expect(updatedClaude).toContain('Never modify billing tables directly.');

    // Malformed settings.json untouched + suggested preview created
    expect(fs.readFileSync(settingsPath, 'utf8')).toBe(brokenSettings);
    expect(fs.existsSync(path.join(dir, '.claude', 'settings.specflow-suggested.json'))).toBe(true);
    // Codex config was not requested when --agents claude
    expect(fs.existsSync(path.join(dir, '.codex', 'config.toml'))).toBe(false);
  });

  it('strictly blocks path traversal and invalid skill identifiers in catalog and add command', async () => {
    const errSpy = vi.spyOn(console, 'error').mockImplementation(() => undefined);
    const dir = makeTempDir();

    const traversalPayloads = [
      '../etc/passwd',
      '../../package.json',
      '..\\..\\windows\\system32',
      'deep-discover/../../evil',
      'foo/bar',
      'DEEP-DISCOVER',
      'unknown-skill',
      '',
    ];

    for (const payload of traversalPayloads) {
      expect(isValidSkillId(payload)).toBe(false);
      expect(() => assertValidSkillId(payload)).toThrow();
      const exitCode = await runAdd(payload, { cwd: dir });
      expect(exitCode).toBe(1);
    }

    expect(errSpy).toHaveBeenCalled();
    expect(fs.readdirSync(dir)).toEqual([]);
  });

  it('adds a single skill, protects local edits without --force, and updates with --force', async () => {
    vi.spyOn(console, 'log').mockImplementation(() => undefined);
    vi.spyOn(console, 'error').mockImplementation(() => undefined);
    const dir = makeTempDir();

    const firstAdd = await runAdd('db-schema', { cwd: dir });
    expect(firstAdd).toBe(0);

    const installedPath = path.join(dir, '.agents', 'skills', 'db-schema', 'SKILL.md');
    expect(fs.existsSync(installedPath)).toBe(true);

    // Simulate local developer edit
    fs.appendFileSync(installedPath, '\n# Local custom note\n', 'utf8');

    // Without --force in non-TTY, refuses overwrite
    const blocked = await runAdd('db-schema', { cwd: dir });
    expect(blocked).toBe(1);
    expect(fs.readFileSync(installedPath, 'utf8')).toContain('# Local custom note');

    // With --force, restores canonical version cleanly
    const forced = await runAdd('db-schema', { force: true, cwd: dir });
    expect(forced).toBe(0);
    expect(fs.readFileSync(installedPath, 'utf8')).not.toContain('# Local custom note');

    // Built-in companion skill change-spec can also be added individually with its reference
    const addedCompanion = await runAdd('change-spec', { cwd: dir });
    expect(addedCompanion).toBe(0);
    expect(fs.existsSync(path.join(dir, '.agents', 'skills', 'change-spec', 'SKILL.md'))).toBe(true);
    expect(
      fs.existsSync(
        path.join(
          dir,
          '.agents',
          'skills',
          'change-spec',
          'references',
          'impact-propagation-checklist.md',
        ),
      ),
    ).toBe(true);
  });

  it('rejects invalid --agents values cleanly with exit code 1', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => undefined);
    const dir = makeTempDir();

    const code = await runInit({ yes: true, agents: 'claude,nonexistent', cwd: dir });
    expect(code).toBe(1);
  });

  it('supports clean single-agent and multi-agent --target selection and rejects invalid or conflicting flags', async () => {
    vi.spyOn(console, 'log').mockImplementation(() => undefined);
    vi.spyOn(console, 'error').mockImplementation(() => undefined);

    const dirAntigravity = makeTempDir();
    expect(await runInit({ yes: true, target: 'antigravity', cwd: dirAntigravity })).toBe(0);
    expect(fs.existsSync(path.join(dirAntigravity, '.agents', 'skills', 'change-spec', 'SKILL.md'))).toBe(true);
    expect(fs.existsSync(path.join(dirAntigravity, 'AGENTS.md'))).toBe(true);
    expect(fs.existsSync(path.join(dirAntigravity, '.claude'))).toBe(false);
    expect(fs.existsSync(path.join(dirAntigravity, 'CLAUDE.md'))).toBe(false);
    expect(fs.existsSync(path.join(dirAntigravity, '.codex'))).toBe(false);

    const dirCursorClaude = makeTempDir();
    expect(await runInit({ yes: true, target: 'cursor,claude', cwd: dirCursorClaude })).toBe(0);
    expect(fs.existsSync(path.join(dirCursorClaude, '.agents', 'skills', 'deep-discover', 'SKILL.md'))).toBe(true);
    expect(fs.existsSync(path.join(dirCursorClaude, '.claude', 'skills', 'deep-discover', 'SKILL.md'))).toBe(true);
    expect(fs.existsSync(path.join(dirCursorClaude, '.codex'))).toBe(false);

    const dirInvalid = makeTempDir();
    expect(await runInit({ yes: true, target: 'invalid-agent', cwd: dirInvalid })).toBe(1);
    expect(await runInit({ yes: true, target: 'claude', agents: 'codex', cwd: dirInvalid })).toBe(1);
  });

  it('bundles validated stack override presets into packages/cli/catalog/overrides/', () => {
    const overridesDir = path.resolve(__dirname, '../catalog/overrides');
    expect(fs.existsSync(overridesDir)).toBe(true);

    const expectedStacks = ['flutter', 'go-rest-api', 'laravel-inertia', 'nextjs-app-router'];
    for (const stack of expectedStacks) {
      const stackDir = path.join(overridesDir, stack);
      expect(fs.existsSync(stackDir)).toBe(true);
      const mdFiles = fs
        .readdirSync(stackDir)
        .filter((file) => file.endsWith('.md') && file !== 'README.md');
      expect(mdFiles.length).toBeGreaterThan(0);
    }
  });

  it('executes built CLI binary dist/index.js cleanly in an isolated temp folder', () => {
    if (!fs.existsSync(CLI_DIST_BIN)) {
      return;
    }

    const dir = makeTempDir();
    const versionOut = execFileSync(process.execPath, [CLI_DIST_BIN, '--version'], {
      cwd: dir,
      encoding: 'utf8',
    }).trim();
    expect(versionOut).toBe('0.1.1');

    const dryRunOut = execFileSync(process.execPath, [CLI_DIST_BIN, 'init', '--yes', '--dry-run'], {
      cwd: dir,
      encoding: 'utf8',
    });
    expect(dryRunOut).toContain('Dry-Run Summary');
    expect(fs.readdirSync(dir)).toEqual([]);

    const targetDryRunOut = execFileSync(
      process.execPath,
      [CLI_DIST_BIN, 'init', '--yes', '--target', 'antigravity', '--dry-run'],
      {
        cwd: dir,
        encoding: 'utf8',
      },
    );
    expect(targetDryRunOut).toContain('.agents/skills/deep-discover/SKILL.md');
    expect(targetDryRunOut).not.toContain('.claude/');
    expect(targetDryRunOut).not.toContain('.codex/');
    expect(fs.readdirSync(dir)).toEqual([]);

    const listJsonOut = execFileSync(process.execPath, [CLI_DIST_BIN, 'list', '--json'], {
      cwd: dir,
      encoding: 'utf8',
    });
    const parsedList = JSON.parse(listJsonOut) as Array<{ name: string; role: string }>;
    expect(parsedList).toHaveLength(9);
    expect(parsedList.some((item) => item.name === 'change-spec' && item.role === 'companion')).toBe(
      true,
    );
  });
});
