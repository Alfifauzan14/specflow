import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { afterEach, describe, expect, it, vi } from 'vitest';

const CANCEL_TOKEN = Symbol('clack-cancel');

const promptMocks = vi.hoisted(() => ({
  intro: vi.fn(),
  outro: vi.fn(),
  note: vi.fn(),
  cancel: vi.fn(),
  multiselect: vi.fn(),
  confirm: vi.fn(),
  isCancel: vi.fn((value: unknown) => value === CANCEL_TOKEN),
}));

vi.mock('@clack/prompts', () => promptMocks);

import { parseAgentsFlag, parseTargetFlag, runInit } from '../src/commands/init.js';
import { runAdd } from '../src/commands/add.js';

const tempDirs: string[] = [];

function makeTempDir(): string {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'specflow-interactive-test-'));
  tempDirs.push(dir);
  return dir;
}

afterEach(() => {
  vi.clearAllMocks();
  vi.restoreAllMocks();
  while (tempDirs.length > 0) {
    const dir = tempDirs.pop();
    if (dir && fs.existsSync(dir)) {
      fs.rmSync(dir, { recursive: true, force: true });
    }
  }
});

describe('interactive init and add flows + flag parsers', () => {
  it('validates empty and alias inputs in parseAgentsFlag and parseTargetFlag', () => {
    expect(() => parseAgentsFlag(' , ')).toThrow(/requires at least one agent/i);
    expect(() => parseTargetFlag(' , ')).toThrow(/requires at least one target/i);
    expect(parseTargetFlag('all')).toEqual(['claude', 'codex', 'universal']);
    expect(parseTargetFlag('windsurf,antigravity')).toEqual(['universal']);
    expect(parseTargetFlag('codex')).toEqual(['codex']);
  });

  it('completes interactive init wizard including existing CLAUDE.md import prompt and Next.js preset note', async () => {
    vi.spyOn(console, 'log').mockImplementation(() => undefined);
    const dir = makeTempDir();

    fs.writeFileSync(
      path.join(dir, 'package.json'),
      JSON.stringify({ dependencies: { next: '15.0.0' } }),
      'utf8',
    );
    fs.writeFileSync(path.join(dir, 'CLAUDE.md'), '# Existing Team Rules\n', 'utf8');

    promptMocks.multiselect
      .mockResolvedValueOnce(['claude', 'codex'])
      .mockResolvedValueOnce(['deep-discover', 'change-spec']);
    promptMocks.confirm
      .mockResolvedValueOnce(true) // guardrails
      .mockResolvedValueOnce(true); // prepend @AGENTS.md

    const code = await runInit({ cwd: dir });
    expect(code).toBe(0);
    expect(promptMocks.intro).toHaveBeenCalledTimes(1);
    expect(promptMocks.outro).toHaveBeenCalledTimes(1);
    expect(fs.readFileSync(path.join(dir, 'CLAUDE.md'), 'utf8')).toContain('@AGENTS.md');
    expect(fs.existsSync(path.join(dir, '.claude', 'skills', 'deep-discover', 'SKILL.md'))).toBe(
      true,
    );
    expect(fs.existsSync(path.join(dir, '.agents', 'skills', 'change-spec', 'SKILL.md'))).toBe(
      true,
    );
  });

  it('returns exit code 2 cleanly when user cancels interactive init at any prompt', async () => {
    const dir = makeTempDir();

    // Cancel at agent selection
    promptMocks.multiselect.mockResolvedValueOnce(CANCEL_TOKEN);
    expect(await runInit({ cwd: dir })).toBe(2);

    // Cancel at skill selection
    promptMocks.multiselect
      .mockResolvedValueOnce(['universal'])
      .mockResolvedValueOnce(CANCEL_TOKEN);
    expect(await runInit({ cwd: dir })).toBe(2);

    // Cancel at guardrails prompt
    promptMocks.multiselect
      .mockResolvedValueOnce(['universal'])
      .mockResolvedValueOnce(['deep-discover']);
    promptMocks.confirm.mockResolvedValueOnce(CANCEL_TOKEN);
    expect(await runInit({ cwd: dir })).toBe(2);

    // Cancel at CLAUDE.md import prompt
    fs.writeFileSync(path.join(dir, 'CLAUDE.md'), '# No import\n', 'utf8');
    promptMocks.multiselect
      .mockResolvedValueOnce(['claude'])
      .mockResolvedValueOnce(['deep-discover']);
    promptMocks.confirm
      .mockResolvedValueOnce(true)
      .mockResolvedValueOnce(CANCEL_TOKEN);
    expect(await runInit({ cwd: dir })).toBe(2);
  });

  it('handles interactive conflict prompts in runAdd (keep local, overwrite, and cancel)', async () => {
    vi.spyOn(console, 'log').mockImplementation(() => undefined);
    const dir = makeTempDir();
    await runAdd('db-schema', { cwd: dir });

    const installedPath = path.join(dir, '.agents', 'skills', 'db-schema', 'SKILL.md');
    fs.appendFileSync(installedPath, '\n# Local note\n', 'utf8');

    const origInTty = Object.getOwnPropertyDescriptor(process.stdin, 'isTTY');
    const origOutTty = Object.getOwnPropertyDescriptor(process.stdout, 'isTTY');
    Object.defineProperty(process.stdin, 'isTTY', { value: true, configurable: true });
    Object.defineProperty(process.stdout, 'isTTY', { value: true, configurable: true });

    try {
      // User declines overwrite
      promptMocks.confirm.mockResolvedValueOnce(false);
      expect(await runAdd('db-schema', { cwd: dir })).toBe(0);
      expect(fs.readFileSync(installedPath, 'utf8')).toContain('# Local note');

      // User cancels prompt
      promptMocks.confirm.mockResolvedValueOnce(CANCEL_TOKEN);
      expect(await runAdd('db-schema', { cwd: dir })).toBe(2);

      // User approves overwrite
      promptMocks.confirm.mockResolvedValueOnce(true);
      expect(await runAdd('db-schema', { cwd: dir })).toBe(0);
      expect(fs.readFileSync(installedPath, 'utf8')).not.toContain('# Local note');
    } finally {
      if (origInTty) {
        Object.defineProperty(process.stdin, 'isTTY', origInTty);
      } else {
        Object.defineProperty(process.stdin, 'isTTY', { value: undefined, configurable: true });
      }
      if (origOutTty) {
        Object.defineProperty(process.stdout, 'isTTY', origOutTty);
      } else {
        Object.defineProperty(process.stdout, 'isTTY', { value: undefined, configurable: true });
      }
    }
  });
});
