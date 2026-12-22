import path from 'node:path';
import type { MergeResult, SkillEntry } from '../core/types.js';
import { mergeAgentsMd, mergeCodexConfig } from '../core/merger.js';
import { installSkillToDirectory } from './shared.js';

export interface CodexAdapterOptions {
  guardrails: boolean;
  dryRun: boolean;
  skipSharedAgentsFiles?: boolean;
}

export function getAgentsSkillsDir(rootDir: string): string {
  return path.join(path.resolve(rootDir), '.agents', 'skills');
}

export function applyCodexAdapter(
  rootDir: string,
  skills: readonly SkillEntry[],
  options: CodexAdapterOptions,
): MergeResult[] {
  const results: MergeResult[] = [];

  if (!options.skipSharedAgentsFiles) {
    const skillsDir = getAgentsSkillsDir(rootDir);
    for (const skill of skills) {
      results.push(installSkillToDirectory(skill, skillsDir, { dryRun: options.dryRun }));
    }
    results.push(mergeAgentsMd(rootDir, { dryRun: options.dryRun }));
  }

  if (options.guardrails) {
    results.push(mergeCodexConfig(rootDir, { dryRun: options.dryRun }));
  }

  return results;
}
