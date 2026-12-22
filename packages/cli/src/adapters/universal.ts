import type { MergeResult, SkillEntry } from '../core/types.js';
import { mergeAgentsMd } from '../core/merger.js';
import { getAgentsSkillsDir } from './codex.js';
import { installSkillToDirectory } from './shared.js';

export interface UniversalAdapterOptions {
  dryRun: boolean;
  skipSharedAgentsFiles?: boolean;
}

export function applyUniversalAdapter(
  rootDir: string,
  skills: readonly SkillEntry[],
  options: UniversalAdapterOptions,
): MergeResult[] {
  if (options.skipSharedAgentsFiles) {
    return [];
  }

  const results: MergeResult[] = [];
  const skillsDir = getAgentsSkillsDir(rootDir);

  for (const skill of skills) {
    results.push(installSkillToDirectory(skill, skillsDir, { dryRun: options.dryRun }));
  }

  results.push(mergeAgentsMd(rootDir, { dryRun: options.dryRun }));

  return results;
}
