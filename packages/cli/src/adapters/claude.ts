import path from 'node:path';
import type { MergeResult, SkillEntry } from '../core/types.js';
import { mergeClaudeMd, mergeClaudeSettings } from '../core/merger.js';
import { installSkillToDirectory } from './shared.js';

export interface ClaudeAdapterOptions {
  guardrails: boolean;
  dryRun: boolean;
  prependAgentsImport?: boolean;
}

export function getClaudeSkillsDir(rootDir: string): string {
  return path.join(path.resolve(rootDir), '.claude', 'skills');
}

export function applyClaudeAdapter(
  rootDir: string,
  skills: readonly SkillEntry[],
  options: ClaudeAdapterOptions,
): MergeResult[] {
  const results: MergeResult[] = [];
  const skillsDir = getClaudeSkillsDir(rootDir);

  for (const skill of skills) {
    results.push(installSkillToDirectory(skill, skillsDir, { dryRun: options.dryRun }));
  }

  results.push(
    mergeClaudeMd(rootDir, {
      dryRun: options.dryRun,
      prependAgentsImport: options.prependAgentsImport ?? true,
    }),
  );

  if (options.guardrails) {
    results.push(mergeClaudeSettings(rootDir, { dryRun: options.dryRun }));
  }

  return results;
}
