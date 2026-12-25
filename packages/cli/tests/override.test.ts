import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { assertValidOverrideId, isValidOverrideId } from '../src/core/catalog.js';
import { detectProject } from '../src/core/detector.js';
import { runInit } from '../src/commands/init.js';
import {
  collectOverrideList,
  runOverride,
  type OverrideListRow,
} from '../src/commands/override.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const CLI_DIST_BIN = path.resolve(__dirname, '../dist/index.js');

const tempDirs: string[] = [];

function makeTempDir(): string {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'specflow-override-test-'));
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

describe('specflow override command and smart stack detection', () => {
  it('lists all 4 bundled stack override presets via collectOverrideList and --list --json', async () => {
    const logSpy = vi.spyOn(console, 'log').mockImplementation(() => undefined);
    const dir = makeTempDir();

    const rows = collectOverrideList(dir);
    expect(rows.map((r) => r.stack)).toEqual([
      'flutter',
      'go-rest-api',
      'laravel-inertia',
      'nextjs-app-router',
    ]);
    expect(rows.every((r) => r.files.length > 0 && !r.files.includes('README.md'))).toBe(true);

    const code = await runOverride(undefined, { list: true, json: true, cwd: dir });
    expect(code).toBe(0);
    const parsed = JSON.parse(String(logSpy.mock.calls[0]?.[0] ?? '[]')) as OverrideListRow[];
    expect(parsed).toHaveLength(4);
  });

  it('exits 1 with actionable error when invoked without a stack name or --list', async () => {
    const errSpy = vi.spyOn(console, 'error').mockImplementation(() => undefined);
    const dir = makeTempDir();

    const code = await runOverride(undefined, { cwd: dir });
    expect(code).toBe(1);
    expect(errSpy).toHaveBeenCalled();
    expect(fs.readdirSync(dir)).toEqual([]);
  });

  it('installs nextjs-app-router into .specflow/overrides/ without README.md and is idempotent', async () => {
    vi.spyOn(console, 'log').mockImplementation(() => undefined);
    const dir = makeTempDir();

    expect(await runOverride('nextjs-app-router', { cwd: dir })).toBe(0);

    const overridesDir = path.join(dir, '.specflow', 'overrides');
    expect(fs.existsSync(path.join(overridesDir, 'build-slice.md'))).toBe(true);
    expect(fs.existsSync(path.join(overridesDir, 'ui-system.md'))).toBe(true);
    expect(fs.existsSync(path.join(overridesDir, 'README.md'))).toBe(false);

    // Re-running is idempotent
    expect(await runOverride('nextjs-app-router', { cwd: dir })).toBe(0);
  });

  it('supports --dry-run without creating any files or directories', async () => {
    vi.spyOn(console, 'log').mockImplementation(() => undefined);
    const dir = makeTempDir();

    expect(await runOverride('laravel-inertia', { dryRun: true, cwd: dir })).toBe(0);
    expect(fs.readdirSync(dir)).toEqual([]);
  });

  it('protects locally modified overrides atomically without --force and overwrites cleanly with --force', async () => {
    vi.spyOn(console, 'log').mockImplementation(() => undefined);
    const errSpy = vi.spyOn(console, 'error').mockImplementation(() => undefined);
    const dir = makeTempDir();

    const overridesDir = path.join(dir, '.specflow', 'overrides');
    fs.mkdirSync(overridesDir, { recursive: true });
    const customContent = '# Custom local Next.js slice rules\n';
    fs.writeFileSync(path.join(overridesDir, 'build-slice.md'), customContent, 'utf8');

    // Without --force: refuses atomically (does NOT partially create ui-system.md)
    expect(await runOverride('nextjs-app-router', { cwd: dir })).toBe(1);
    expect(errSpy).toHaveBeenCalled();
    expect(fs.readFileSync(path.join(overridesDir, 'build-slice.md'), 'utf8')).toBe(customContent);
    expect(fs.existsSync(path.join(overridesDir, 'ui-system.md'))).toBe(false);

    // With --force: overwrites build-slice.md and installs ui-system.md
    expect(await runOverride('nextjs-app-router', { force: true, cwd: dir })).toBe(0);
    expect(fs.readFileSync(path.join(overridesDir, 'build-slice.md'), 'utf8')).not.toBe(
      customContent,
    );
    expect(fs.existsSync(path.join(overridesDir, 'ui-system.md'))).toBe(true);
  });

  it('strictly blocks path traversal and invalid stack preset identifiers', async () => {
    const errSpy = vi.spyOn(console, 'error').mockImplementation(() => undefined);
    const dir = makeTempDir();

    const payloads = [
      '../etc/passwd',
      '../../package.json',
      '..\\..\\windows\\system32',
      'flutter/../../evil',
      'foo/bar',
      'FLUTTER',
      'unknown-stack',
      '',
    ];

    for (const payload of payloads) {
      expect(isValidOverrideId(payload)).toBe(false);
      expect(() => assertValidOverrideId(payload)).toThrow();
      expect(await runOverride(payload, { cwd: dir })).toBe(1);
    }

    expect(errSpy).toHaveBeenCalled();
    expect(fs.readdirSync(dir)).toEqual([]);
  });

  it('detects Next.js, Laravel, Flutter, and Go stacks and suggests matching override presets during init', async () => {
    const logSpy = vi.spyOn(console, 'log').mockImplementation(() => undefined);

    const nextDir = makeTempDir();
    fs.writeFileSync(
      path.join(nextDir, 'package.json'),
      JSON.stringify({ dependencies: { next: '15.0.0', react: '19.0.0' } }),
      'utf8',
    );
    const nextDetect = detectProject(nextDir);
    expect(nextDetect.stacks).toContain('Next.js');
    expect(nextDetect.suggestedOverrides).toContain('nextjs-app-router');

    // init suggests the preset without auto-installing .specflow/overrides/
    expect(await runInit({ yes: true, target: 'antigravity', cwd: nextDir })).toBe(0);
    const initOutput = logSpy.mock.calls.map((call) => String(call[0] ?? '')).join('\n');
    expect(initOutput).toContain('npx @alfifauzan/specflow override nextjs-app-router');
    expect(fs.existsSync(path.join(nextDir, '.specflow', 'overrides'))).toBe(false);

    const laravelDir = makeTempDir();
    fs.writeFileSync(
      path.join(laravelDir, 'composer.json'),
      JSON.stringify({ require: { 'laravel/framework': '^11.0' } }),
      'utf8',
    );
    const laravelDetect = detectProject(laravelDir);
    expect(laravelDetect.stacks).toContain('Laravel');
    expect(laravelDetect.suggestedOverrides).toContain('laravel-inertia');

    const flutterDir = makeTempDir();
    fs.writeFileSync(
      path.join(flutterDir, 'pubspec.yaml'),
      'name: pos_app\ndependencies:\n  flutter:\n    sdk: flutter\n',
      'utf8',
    );
    const flutterDetect = detectProject(flutterDir);
    expect(flutterDetect.stacks).toContain('Flutter');
    expect(flutterDetect.suggestedOverrides).toContain('flutter');

    const goDir = makeTempDir();
    fs.writeFileSync(path.join(goDir, 'go.mod'), 'module example.com/api\n\ngo 1.22\n', 'utf8');
    const goDetect = detectProject(goDir);
    expect(goDetect.stacks).toContain('Go');
    expect(goDetect.suggestedOverrides).toContain('go-rest-api');
  });

  it('executes built CLI binary "specflow override" commands cleanly in an isolated temp folder', () => {
    if (!fs.existsSync(CLI_DIST_BIN)) {
      return;
    }

    const dir = makeTempDir();
    const listOut = execFileSync(process.execPath, [CLI_DIST_BIN, 'override', '--list', '--json'], {
      cwd: dir,
      encoding: 'utf8',
    });
    const parsed = JSON.parse(listOut) as OverrideListRow[];
    expect(parsed).toHaveLength(4);

    const dryRunOut = execFileSync(
      process.execPath,
      [CLI_DIST_BIN, 'override', 'go-rest-api', '--dry-run'],
      {
        cwd: dir,
        encoding: 'utf8',
      },
    );
    expect(dryRunOut).toContain('Dry-Run');
    expect(fs.readdirSync(dir)).toEqual([]);

    execFileSync(process.execPath, [CLI_DIST_BIN, 'override', 'go-rest-api'], {
      cwd: dir,
      encoding: 'utf8',
    });
    expect(fs.existsSync(path.join(dir, '.specflow', 'overrides', 'db-schema.md'))).toBe(true);
    expect(fs.existsSync(path.join(dir, '.specflow', 'overrides', 'build-slice.md'))).toBe(true);
  });

  it('prints human-readable --list table and all --dry-run badges (UNCHANGED, WOULD SKIP, WOULD OVERWRITE)', async () => {
    const logSpy = vi.spyOn(console, 'log').mockImplementation(() => undefined);
    const dir = makeTempDir();

    expect(await runOverride(undefined, { list: true, cwd: dir })).toBe(0);
    const listText = logSpy.mock.calls.map((c) => String(c[0] ?? '')).join('\n');
    expect(listText).toContain('SpecFlow Bundled Stack Override Presets');
    expect(listText).toContain('nextjs-app-router');

    // Install preset, modify one file, leave the other identical
    await runOverride('nextjs-app-router', { cwd: dir });
    const buildSlicePath = path.join(dir, '.specflow', 'overrides', 'build-slice.md');
    fs.writeFileSync(buildSlicePath, '# Modified locally\n', 'utf8');

    // Dry-run without --force -> WOULD SKIP + UNCHANGED
    logSpy.mockClear();
    expect(await runOverride('nextjs-app-router', { dryRun: true, cwd: dir })).toBe(0);
    const skipOut = logSpy.mock.calls.map((c) => String(c[0] ?? '')).join('\n');
    expect(skipOut).toContain('WOULD SKIP');
    expect(skipOut).toContain('UNCHANGED');

    // Dry-run with --force -> WOULD OVERWRITE + UNCHANGED (still leaves local file untouched)
    logSpy.mockClear();
    expect(await runOverride('nextjs-app-router', { dryRun: true, force: true, cwd: dir })).toBe(0);
    const overwriteOut = logSpy.mock.calls.map((c) => String(c[0] ?? '')).join('\n');
    expect(overwriteOut).toContain('WOULD OVERWRITE');
    expect(fs.readFileSync(buildSlicePath, 'utf8')).toBe('# Modified locally\n');
  });
});
