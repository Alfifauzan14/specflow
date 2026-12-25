import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  isValidOverrideId,
  loadBundledOverride,
  parseSkillFrontmatter,
  resolveBundledCatalogDir,
  resolveBundledOverridesDir,
} from '../src/core/catalog.js';
import { detectConfiguredAgents, detectProject } from '../src/core/detector.js';
import { runAdd } from '../src/commands/add.js';
import { runInit } from '../src/commands/init.js';
import { runList, type ListedSkillRow } from '../src/commands/list.js';

const tempDirs: string[] = [];

function makeTempDir(): string {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'specflow-unit-test-'));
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

describe('project and agent detector (detector.ts)', () => {
  it('detects empty repositories, .git dirs, and polyglot stacks accurately', () => {
    const emptyDir = makeTempDir();
    const emptyDetection = detectProject(emptyDir);
    expect(emptyDetection.stacks).toEqual(['Generic / Empty Repository']);
    expect(emptyDetection.suggestedOverrides).toEqual([]);
    expect(emptyDetection.isGitRepo).toBe(false);

    const polyglotDir = makeTempDir();
    fs.mkdirSync(path.join(polyglotDir, '.git'));
    fs.writeFileSync(
      path.join(polyglotDir, 'package.json'),
      JSON.stringify({
        dependencies: { react: '^18.0.0', vue: '^3.0.0' },
        devDependencies: { typescript: '^5.0.0', vite: '^6.0.0' },
      }),
      'utf8',
    );
    fs.writeFileSync(path.join(polyglotDir, 'requirements.txt'), 'fastapi\n', 'utf8');
    fs.writeFileSync(path.join(polyglotDir, 'Cargo.toml'), '[package]\nname = "demo"\n', 'utf8');
    fs.writeFileSync(path.join(polyglotDir, 'pom.xml'), '<project/>\n', 'utf8');
    fs.writeFileSync(path.join(polyglotDir, 'Gemfile'), 'source "https://rubygems.org"\n', 'utf8');
    fs.writeFileSync(path.join(polyglotDir, 'composer.json'), '{"name": "acme/php-lib"}\n', 'utf8');
    fs.writeFileSync(path.join(polyglotDir, 'pubspec.yaml'), 'name: dart_cli\n', 'utf8');

    const detected = detectProject(polyglotDir);
    expect(detected.isGitRepo).toBe(true);
    expect(detected.stacks).toEqual(
      expect.arrayContaining([
        'Node.js',
        'TypeScript',
        'React',
        'Vite',
        'Vue',
        'Python',
        'Rust',
        'Java',
        'Ruby',
        'PHP',
      ]),
    );
    expect(detected.stacks).not.toContain('Flutter');
    expect(detected.stacks).not.toContain('Laravel');
  });

  it('handles malformed or non-object package.json and composer.json plus Laravel artisan detection', () => {
    const malformedDir = makeTempDir();
    fs.writeFileSync(path.join(malformedDir, 'package.json'), '{ broken json', 'utf8');
    fs.writeFileSync(path.join(malformedDir, 'composer.json'), '{ broken composer', 'utf8');
    const malformed = detectProject(malformedDir);
    expect(malformed.stacks).toEqual(['Node.js', 'PHP']);

    const arrayPkgDir = makeTempDir();
    fs.writeFileSync(path.join(arrayPkgDir, 'package.json'), '["not", "an", "object"]', 'utf8');
    expect(detectProject(arrayPkgDir).stacks).toEqual(['Node.js']);

    const artisanDir = makeTempDir();
    fs.writeFileSync(path.join(artisanDir, 'composer.json'), '{}', 'utf8');
    fs.writeFileSync(path.join(artisanDir, 'artisan'), '#!/usr/bin/env php\n', 'utf8');
    const laravel = detectProject(artisanDir);
    expect(laravel.stacks).toContain('Laravel');
    expect(laravel.suggestedOverrides).toContain('laravel-inertia');
  });

  it('detects configured agents cleanly across single and multi-agent layouts', () => {
    const emptyDir = makeTempDir();
    expect(detectConfiguredAgents(emptyDir)).toEqual([]);

    const claudeOnly = makeTempDir();
    fs.writeFileSync(path.join(claudeOnly, 'CLAUDE.md'), '@AGENTS.md\n', 'utf8');
    expect(detectConfiguredAgents(claudeOnly)).toEqual(['claude']);

    const codexOnly = makeTempDir();
    fs.mkdirSync(path.join(codexOnly, '.codex'));
    expect(detectConfiguredAgents(codexOnly)).toEqual(['codex']);

    const universalOnly = makeTempDir();
    fs.writeFileSync(path.join(universalOnly, 'AGENTS.md'), '# Rules\n', 'utf8');
    expect(detectConfiguredAgents(universalOnly)).toEqual(['universal']);

    const allDir = makeTempDir();
    fs.mkdirSync(path.join(allDir, '.claude', 'skills'), { recursive: true });
    fs.mkdirSync(path.join(allDir, '.codex'), { recursive: true });
    fs.mkdirSync(path.join(allDir, '.agents', 'skills'), { recursive: true });
    expect(detectConfiguredAgents(allDir)).toEqual(['claude', 'codex', 'universal']);
  });
});

describe('specflow list and add commands', () => {
  it('prints formatted tables, empty --installed guidance, filtered --installed rows, and --json', async () => {
    const logSpy = vi.spyOn(console, 'log').mockImplementation(() => undefined);
    const dir = makeTempDir();

    // Uninitialized --installed warns cleanly
    expect(await runList({ installed: true, cwd: dir })).toBe(0);
    const emptyOutput = logSpy.mock.calls.map((c) => String(c[0] ?? '')).join('\n');
    expect(emptyOutput).toContain('No SpecFlow skills installed');

    // Full table output
    logSpy.mockClear();
    expect(await runList({ cwd: dir })).toBe(0);
    const fullTable = logSpy.mock.calls.map((c) => String(c[0] ?? '')).join('\n');
    expect(fullTable).toContain('SpecFlow Canonical Skills');
    expect(fullTable).toContain('change-spec');
    expect(fullTable).toContain('companion');

    // Initialize single-agent and verify --installed + --json
    await runInit({ yes: true, target: 'antigravity', cwd: dir });
    logSpy.mockClear();
    expect(await runList({ installed: true, json: true, cwd: dir })).toBe(0);
    const parsed = JSON.parse(String(logSpy.mock.calls[0]?.[0] ?? '[]')) as ListedSkillRow[];
    expect(parsed).toHaveLength(9);
    expect(parsed.every((row) => row.installed && row.installedIn.includes('.agents/skills'))).toBe(
      true,
    );
  });

  it('installs skills into both .claude/skills and .agents/skills and reports UNCHANGED on idempotent re-add', async () => {
    const logSpy = vi.spyOn(console, 'log').mockImplementation(() => undefined);
    const dir = makeTempDir();

    await runInit({ yes: true, target: 'claude,cursor', cwd: dir });
    logSpy.mockClear();

    // Re-adding an unmodified skill updates both configured agent dirs as UNCHANGED
    expect(await runAdd('deep-discover', { cwd: dir })).toBe(0);
    const output = logSpy.mock.calls.map((c) => String(c[0] ?? '')).join('\n');
    expect(output).toContain('UNCHANGED');
    expect(output).toContain('.claude/skills/deep-discover/SKILL.md');
    expect(output).toContain('.agents/skills/deep-discover/SKILL.md');
  });
});

describe('catalog frontmatter and override edge cases (catalog.ts)', () => {
  it('parses quoted values and comments and rejects malformed frontmatter', () => {
    expect(parseSkillFrontmatter('# No frontmatter')).toBeNull();
    expect(parseSkillFrontmatter('---\ninvalid line without colon\n---\n# Body\n')).toBeNull();
    expect(parseSkillFrontmatter('---\n: empty-key\n---\n# Body\n')).toBeNull();

    const parsed = parseSkillFrontmatter(
      '---\n# comment\nname: "db-schema"\ndescription: \'Single quoted. Do not use for UI.\'\n---\n# Body\n',
    );
    expect(parsed).not.toBeNull();
    expect(parsed?.fields.name).toBe('db-schema');
    expect(parsed?.fields.description).toBe('Single quoted. Do not use for UI.');
  });

  it('supports custom override directories and fallback summary when README.md is absent', () => {
    const customRoot = makeTempDir();
    const presetDir = path.join(customRoot, 'custom-stack');
    fs.mkdirSync(presetDir, { recursive: true });
    fs.writeFileSync(path.join(presetDir, 'build-slice.md'), '# Custom slice rule\n', 'utf8');

    expect(resolveBundledCatalogDir(customRoot)).toBe(path.resolve(customRoot));
    expect(resolveBundledOverridesDir(customRoot)).toBe(path.resolve(customRoot));
    expect(isValidOverrideId('custom-stack', customRoot)).toBe(true);
    expect(isValidOverrideId('missing', path.join(customRoot, 'nonexistent'))).toBe(false);

    const loaded = loadBundledOverride('custom-stack', customRoot);
    expect(loaded.summary).toBe('Stack override preset for custom-stack');
    expect(loaded.files).toHaveLength(1);
    expect(loaded.files[0]?.skillName).toBe('build-slice');
  });
});
