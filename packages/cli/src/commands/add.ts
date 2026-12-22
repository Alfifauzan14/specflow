import path from 'node:path';
import * as p from '@clack/prompts';
import pc from 'picocolors';
import { loadBundledSkill } from '../core/catalog.js';
import { detectConfiguredAgents } from '../core/detector.js';
import { getClaudeSkillsDir } from '../adapters/claude.js';
import { getAgentsSkillsDir } from '../adapters/codex.js';
import { installSkillToDirectory, isSkillLocallyModified } from '../adapters/shared.js';

export interface AddCommandOptions {
  force?: boolean;
  cwd?: string;
}

export async function runAdd(
  skillName: string,
  options: AddCommandOptions = {},
): Promise<number> {
  const rootDir = path.resolve(options.cwd ?? process.cwd());

  let skill;
  try {
    skill = loadBundledSkill(skillName);
  } catch (err) {
    console.error(pc.red(err instanceof Error ? err.message : String(err)));
    return 1;
  }

  const configuredAgents = detectConfiguredAgents(rootDir);
  const targetDirs: string[] = [];

  if (configuredAgents.includes('claude')) {
    targetDirs.push(getClaudeSkillsDir(rootDir));
  }
  if (configuredAgents.includes('codex') || configuredAgents.includes('universal')) {
    targetDirs.push(getAgentsSkillsDir(rootDir));
  }
  if (targetDirs.length === 0) {
    targetDirs.push(getAgentsSkillsDir(rootDir));
  }

  const isInteractive = Boolean(process.stdin.isTTY && process.stdout.isTTY);

  for (const targetDir of targetDirs) {
    const modified = isSkillLocallyModified(skill, targetDir);
    if (modified && options.force !== true) {
      const relPath = path.relative(rootDir, path.join(targetDir, skill.name, 'SKILL.md')).split(path.sep).join('/');
      if (isInteractive) {
        const shouldOverwrite = await p.confirm({
          message: `Local modifications detected in ${relPath}. Overwrite with bundled "${skill.name}"?`,
          initialValue: false,
        });
        if (p.isCancel(shouldOverwrite)) {
          p.cancel('Operation cancelled.');
          return 2;
        }
        if (!shouldOverwrite) {
          console.log(pc.yellow(`Skipped ${relPath} (kept local modifications).`));
          continue;
        }
      } else {
        console.error(
          pc.red(
            `Refused to overwrite locally modified skill at ${relPath}. Pass --force to overwrite.`,
          ),
        );
        return 1;
      }
    }

    const result = installSkillToDirectory(skill, targetDir, { force: options.force });
    const relPath = path.relative(rootDir, result.filePath).split(path.sep).join('/');
    const badge =
      result.action === 'created'
        ? pc.green('CREATED  ')
        : result.action === 'merged'
          ? pc.cyan('UPDATED  ')
          : pc.dim('UNCHANGED');
    console.log(`${badge}  ${pc.bold(relPath)}  ${pc.dim(result.details)}`);
  }

  return 0;
}
