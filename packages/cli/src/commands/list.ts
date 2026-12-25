import fs from 'node:fs';
import path from 'node:path';
import pc from 'picocolors';
import { loadBundledCatalog } from '../core/catalog.js';
import type { SkillRole } from '../core/types.js';
import { getClaudeSkillsDir } from '../adapters/claude.js';
import { getAgentsSkillsDir } from '../adapters/codex.js';

export interface ListCommandOptions {
  installed?: boolean;
  json?: boolean;
  cwd?: string;
}

export interface ListedSkillRow {
  stage: string;
  name: string;
  role: SkillRole;
  installed: boolean;
  installedIn: string[];
  triggers: {
    claude: string;
    codex: string;
    universal: string;
  };
  outputArtifact: string;
  flags: string[];
}

export function collectSkillList(rootDir: string): ListedSkillRow[] {
  const resolvedRoot = path.resolve(rootDir);
  const catalog = loadBundledCatalog();
  const claudeDir = getClaudeSkillsDir(resolvedRoot);
  const agentsDir = getAgentsSkillsDir(resolvedRoot);

  return catalog.map((skill) => {
    const installedIn: string[] = [];
    if (fs.existsSync(path.join(claudeDir, skill.name, 'SKILL.md'))) {
      installedIn.push('.claude/skills');
    }
    if (fs.existsSync(path.join(agentsDir, skill.name, 'SKILL.md'))) {
      installedIn.push('.agents/skills');
    }

    const flags: string[] = [];
    if (skill.role === 'companion') {
      flags.push('companion');
    }
    if (skill.context === 'fork') {
      flags.push('context: fork');
    }
    if (skill.disableModelInvocation) {
      flags.push('manual-only');
    }

    return {
      stage: skill.stage,
      name: skill.name,
      role: skill.role,
      installed: installedIn.length > 0,
      installedIn,
      triggers: skill.triggers,
      outputArtifact: skill.outputArtifact,
      flags,
    };
  });
}

function padRight(value: string, width: number): string {
  return value.length >= width ? value : `${value}${' '.repeat(width - value.length)}`;
}

export async function runList(options: ListCommandOptions = {}): Promise<number> {
  const rootDir = path.resolve(options.cwd ?? process.cwd());
  let rows = collectSkillList(rootDir);

  if (options.installed === true) {
    rows = rows.filter((row) => row.installed);
  }

  if (options.json === true) {
    console.log(JSON.stringify(rows, null, 2));
    return 0;
  }

  if (rows.length === 0) {
    console.log(pc.yellow('No SpecFlow skills installed in this workspace. Run "npx @alfifauzan/specflow init".'));
    return 0;
  }

  console.log(pc.bold('\nSpecFlow Canonical Skills\n'));
  console.log(
    pc.dim(
      `${padRight('STAGE', 7)}${padRight('SKILL', 17)}${padRight('STATUS', 12)}${padRight('TRIGGERS', 20)}${padRight('OUTPUT', 36)}FLAGS`,
    ),
  );
  console.log(pc.dim('-'.repeat(106)));

  for (const row of rows) {
    const statusLabel = row.installed ? pc.green(padRight('installed', 12)) : pc.dim(padRight('available', 12));
    const triggerCell = padRight(`/  $  @`, 20);
    const outputCell = padRight(
      row.outputArtifact.length > 34 ? `${row.outputArtifact.slice(0, 31)}...` : row.outputArtifact,
      36,
    );
    const flagsCell = row.flags.length > 0 ? pc.yellow(row.flags.join(', ')) : pc.dim('-');

    console.log(
      `${pc.cyan(padRight(row.stage, 7))}${pc.bold(padRight(row.name, 17))}${statusLabel}${triggerCell}${outputCell}${flagsCell}`,
    );
  }

  console.log(
    pc.dim('\nNative invocation: Claude Code (/<name>), OpenAI Codex CLI ($<name>), Cursor / Universal (@<name>).\n'),
  );
  return 0;
}
