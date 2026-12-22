import fs from 'node:fs';
import path from 'node:path';
import type { MergeResult, SkillEntry } from '../core/types.js';
import { normalizeNewlines } from '../core/catalog.js';

export interface InstallSkillOptions {
  dryRun?: boolean;
  force?: boolean;
}

function readNormalizedIfExists(filePath: string): string | null {
  if (!fs.existsSync(filePath)) {
    return null;
  }
  return normalizeNewlines(fs.readFileSync(filePath, 'utf8'));
}

export function isSkillLocallyModified(skill: SkillEntry, targetSkillsDir: string): boolean {
  const resolvedSkillsDir = path.resolve(targetSkillsDir);
  const targetSkillDir = path.resolve(resolvedSkillsDir, skill.name);
  const targetSkillFile = path.join(targetSkillDir, 'SKILL.md');

  const existingSkill = readNormalizedIfExists(targetSkillFile);
  if (existingSkill === null) {
    return false;
  }

  if (existingSkill !== skill.rawContent) {
    return true;
  }

  for (const relFile of skill.extraFiles) {
    const srcPath = path.join(skill.dirPath, relFile);
    const destPath = path.join(targetSkillDir, relFile);
    const existingExtra = readNormalizedIfExists(destPath);
    if (existingExtra === null) {
      return true;
    }
    const srcContent = normalizeNewlines(fs.readFileSync(srcPath, 'utf8'));
    if (existingExtra !== srcContent) {
      return true;
    }
  }

  return false;
}

export function installSkillToDirectory(
  skill: SkillEntry,
  targetSkillsDir: string,
  options: InstallSkillOptions = {},
): MergeResult {
  const resolvedSkillsDir = path.resolve(targetSkillsDir);
  const targetSkillDir = path.resolve(resolvedSkillsDir, skill.name);
  const safePrefix = `${resolvedSkillsDir}${path.sep}`;

  if (!targetSkillDir.startsWith(safePrefix)) {
    throw new Error(`Refused to write skill outside target directory: ${targetSkillDir}`);
  }

  const targetSkillFile = path.join(targetSkillDir, 'SKILL.md');
  const dryRun = options.dryRun === true;
  const existed = fs.existsSync(targetSkillFile);

  if (existed && !isSkillLocallyModified(skill, resolvedSkillsDir)) {
    return {
      filePath: targetSkillFile,
      action: 'unchanged',
      details: `${skill.name} is already up to date`,
    };
  }

  if (!dryRun) {
    fs.mkdirSync(targetSkillDir, { recursive: true });
    fs.writeFileSync(targetSkillFile, skill.rawContent, 'utf8');

    for (const relFile of skill.extraFiles) {
      const srcPath = path.join(skill.dirPath, relFile);
      const destPath = path.resolve(targetSkillDir, relFile);
      if (!destPath.startsWith(`${targetSkillDir}${path.sep}`)) {
        throw new Error(`Refused to write reference file outside skill directory: ${destPath}`);
      }
      fs.mkdirSync(path.dirname(destPath), { recursive: true });
      const data = fs.readFileSync(srcPath);
      fs.writeFileSync(destPath, data);
    }
  }

  const action = existed ? 'merged' : 'created';
  const refNote = skill.extraFiles.length > 0 ? ` (+ ${skill.extraFiles.length} ref)` : '';
  const verb = dryRun ? (existed ? 'Would update' : 'Would install') : existed ? 'Updated' : 'Installed';

  return {
    filePath: targetSkillFile,
    action,
    details: `${verb} ${skill.name}${refNote}`,
  };
}
