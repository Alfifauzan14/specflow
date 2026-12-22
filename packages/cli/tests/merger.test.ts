import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { afterEach, describe, expect, it } from 'vitest';
import {
  REQUIRED_CLAUDE_DENY_RULES,
  SPECFLOW_END_MARKER,
  SPECFLOW_START_MARKER,
  mergeAgentsMd,
  mergeClaudeMd,
  mergeClaudeSettings,
  mergeCodexConfig,
} from '../src/core/merger.js';

const tempDirs: string[] = [];

function makeTempDir(): string {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'specflow-merger-test-'));
  tempDirs.push(dir);
  return dir;
}

afterEach(() => {
  while (tempDirs.length > 0) {
    const dir = tempDirs.pop();
    if (dir && fs.existsSync(dir)) {
      fs.rmSync(dir, { recursive: true, force: true });
    }
  }
});

describe('Markdown safe mergers (AGENTS.md & CLAUDE.md)', () => {
  it('creates AGENTS.md with sentinels and stays idempotent on second run', () => {
    const dir = makeTempDir();
    const first = mergeAgentsMd(dir);
    expect(first.action).toBe('created');

    const content = fs.readFileSync(path.join(dir, 'AGENTS.md'), 'utf8');
    expect(content).toContain(SPECFLOW_START_MARKER);
    expect(content).toContain(SPECFLOW_END_MARKER);

    const second = mergeAgentsMd(dir);
    expect(second.action).toBe('unchanged');
  });

  it('preserves custom team rules in AGENTS.md when appending and replacing sentinel blocks', () => {
    const dir = makeTempDir();
    const agentsPath = path.join(dir, 'AGENTS.md');
    const customTop = '# Custom Team Engineering Rules\n\n- Always run integration tests before deploy.';
    fs.writeFileSync(agentsPath, `${customTop}\n`, 'utf8');

    const appended = mergeAgentsMd(dir);
    expect(appended.action).toBe('merged');

    const afterAppend = fs.readFileSync(agentsPath, 'utf8');
    expect(afterAppend.startsWith(customTop)).toBe(true);
    expect(afterAppend).toContain(SPECFLOW_START_MARKER);

    // Modify block inside sentinels and add footer below sentinels
    const customBottom = '\n## Footer Team Note\nDo not delete this footer.\n';
    const modified = `${customTop}\n\n${SPECFLOW_START_MARKER}\nOLD BLOCK\n${SPECFLOW_END_MARKER}${customBottom}`;
    fs.writeFileSync(agentsPath, modified, 'utf8');

    const updated = mergeAgentsMd(dir);
    expect(updated.action).toBe('merged');

    const afterUpdate = fs.readFileSync(agentsPath, 'utf8');
    expect(afterUpdate.startsWith(`${customTop}\n\n${SPECFLOW_START_MARKER}`)).toBe(true);
    expect(afterUpdate.endsWith(customBottom)).toBe(true);
    expect(afterUpdate).not.toContain('OLD BLOCK');
  });

  it('preserves custom CLAUDE.md rules while prepending @AGENTS.md import', () => {
    const dir = makeTempDir();
    const claudePath = path.join(dir, 'CLAUDE.md');
    const customClaude = '# Team Claude Rules\n\nUse strict TypeScript across all packages.\n';
    fs.writeFileSync(claudePath, customClaude, 'utf8');

    const merged = mergeClaudeMd(dir);
    expect(merged.action).toBe('merged');

    const next = fs.readFileSync(claudePath, 'utf8');
    expect(next.startsWith('@AGENTS.md\n\n# Team Claude Rules')).toBe(true);
    expect(next).toContain('Use strict TypeScript across all packages.');
    expect(next).toContain(SPECFLOW_START_MARKER);
  });

  it('respects prependAgentsImport: false on existing CLAUDE.md', () => {
    const dir = makeTempDir();
    const claudePath = path.join(dir, 'CLAUDE.md');
    fs.writeFileSync(claudePath, '# Keep My Top Line\n', 'utf8');

    const merged = mergeClaudeMd(dir, { prependAgentsImport: false });
    expect(merged.action).toBe('merged');

    const next = fs.readFileSync(claudePath, 'utf8');
    expect(next.startsWith('# Keep My Top Line')).toBe(true);
    expect(next).not.toMatch(/^@AGENTS\.md/m);
  });
});

describe('JSON safe merger (.claude/settings.json)', () => {
  it('union-merges permissions.deny while preserving custom permissions and hooks', () => {
    const dir = makeTempDir();
    const settingsPath = path.join(dir, '.claude', 'settings.json');
    fs.mkdirSync(path.dirname(settingsPath), { recursive: true });
    fs.writeFileSync(
      settingsPath,
      JSON.stringify(
        {
          hooks: { PreToolUse: [{ matcher: 'Bash', command: 'echo ok' }] },
          permissions: {
            allow: ['Read(src/**)'],
            deny: ['Read(secrets.txt)', 'Read(.env)'],
          },
        },
        null,
        2,
      ),
      'utf8',
    );

    const res = mergeClaudeSettings(dir);
    expect(res.action).toBe('merged');

    const parsed = JSON.parse(fs.readFileSync(settingsPath, 'utf8')) as {
      hooks: unknown;
      permissions: { allow: string[]; deny: string[] };
    };
    expect(parsed.hooks).toEqual({ PreToolUse: [{ matcher: 'Bash', command: 'echo ok' }] });
    expect(parsed.permissions.allow).toEqual(['Read(src/**)']);
    expect(parsed.permissions.deny).toContain('Read(secrets.txt)');
    for (const rule of REQUIRED_CLAUDE_DENY_RULES) {
      expect(parsed.permissions.deny).toContain(rule);
    }
    // No duplicate Read(.env)
    expect(parsed.permissions.deny.filter((entry) => entry === 'Read(.env)')).toHaveLength(1);

    const second = mergeClaudeSettings(dir);
    expect(second.action).toBe('unchanged');
  });

  it('never clobbers malformed .claude/settings.json and writes .specflow-suggested.json instead', () => {
    const dir = makeTempDir();
    const settingsPath = path.join(dir, '.claude', 'settings.json');
    const suggestedPath = path.join(dir, '.claude', 'settings.specflow-suggested.json');
    fs.mkdirSync(path.dirname(settingsPath), { recursive: true });

    const brokenJson = '{\n  "permissions": {\n    "deny": ["Read(.env)",\n  }\n}';
    fs.writeFileSync(settingsPath, brokenJson, 'utf8');

    const res = mergeClaudeSettings(dir);
    expect(res.action).toBe('skipped-invalid');
    expect(res.details).toContain('Malformed JSON');

    // Original broken file is untouched byte-for-byte
    expect(fs.readFileSync(settingsPath, 'utf8')).toBe(brokenJson);

    // Suggested preview exists and is valid JSON with all 4 required deny rules
    expect(fs.existsSync(suggestedPath)).toBe(true);
    const suggested = JSON.parse(fs.readFileSync(suggestedPath, 'utf8')) as {
      permissions: { deny: string[] };
    };
    expect(suggested.permissions.deny).toEqual([...REQUIRED_CLAUDE_DENY_RULES]);
  });
});

describe('TOML safe merger (.codex/config.toml)', () => {
  it('creates .codex/config.toml with workspace-write sandbox when missing', () => {
    const dir = makeTempDir();
    const res = mergeCodexConfig(dir);
    expect(res.action).toBe('created');
    const content = fs.readFileSync(path.join(dir, '.codex', 'config.toml'), 'utf8');
    expect(content).toContain('sandbox_mode = "workspace-write"');
  });

  it('preserves existing top-level sandbox_mode setting untouched', () => {
    const dir = makeTempDir();
    const configPath = path.join(dir, '.codex', 'config.toml');
    fs.mkdirSync(path.dirname(configPath), { recursive: true });
    const existing = 'model = "gpt-5-codex"\nsandbox_mode = "read-only"\n';
    fs.writeFileSync(configPath, existing, 'utf8');

    const res = mergeCodexConfig(dir);
    expect(res.action).toBe('unchanged');
    expect(fs.readFileSync(configPath, 'utf8')).toBe(existing);
  });

  it('keeps sandbox_mode at top-level before TOML [table] sections', () => {
    const dir = makeTempDir();
    const configPath = path.join(dir, '.codex', 'config.toml');
    fs.mkdirSync(path.dirname(configPath), { recursive: true });
    fs.writeFileSync(configPath, '[profiles.fast]\nmodel = "o4-mini"\n', 'utf8');

    const res = mergeCodexConfig(dir);
    expect(res.action).toBe('merged');

    const content = fs.readFileSync(configPath, 'utf8');
    expect(content.indexOf('sandbox_mode = "workspace-write"')).toBeLessThan(
      content.indexOf('[profiles.fast]'),
    );
  });

  it('performs zero disk writes in dryRun mode', () => {
    const dir = makeTempDir();
    expect(mergeAgentsMd(dir, { dryRun: true }).action).toBe('created');
    expect(mergeClaudeMd(dir, { dryRun: true }).action).toBe('created');
    expect(mergeClaudeSettings(dir, { dryRun: true }).action).toBe('created');
    expect(mergeCodexConfig(dir, { dryRun: true }).action).toBe('created');
    expect(fs.readdirSync(dir)).toEqual([]);
  });
});
