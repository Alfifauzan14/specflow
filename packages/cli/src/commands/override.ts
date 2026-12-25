import fs from 'node:fs';
import path from 'node:path';
import pc from 'picocolors';
import {
  loadBundledOverride,
  loadBundledOverrides,
  normalizeNewlines,
} from '../core/catalog.js';
import type { OverridePresetEntry, OverridePresetFile } from '../core/types.js';

export interface OverrideCommandOptions {
  list?: boolean;
  dryRun?: boolean;
  force?: boolean;
  json?: boolean;
  cwd?: string;
}

export interface OverrideListRow {
  stack: string;
  summary: string;
  files: string[];
  installedFiles: string[];
}

type PlannedFileAction = 'create' | 'unchanged' | 'overwrite' | 'conflict';

interface PlannedOverrideWrite {
  file: OverridePresetFile;
  destPath: string;
  relPath: string;
  action: PlannedFileAction;
}

function getWorkspaceOverridesDir(rootDir: string): string {
  return path.resolve(rootDir, '.specflow', 'overrides');
}

function padRight(value: string, width: number): string {
  return value.length >= width ? value : `${value}${' '.repeat(width - value.length)}`;
}

export function collectOverrideList(rootDir: string): OverrideListRow[] {
  const resolvedRoot = path.resolve(rootDir);
  const targetDir = getWorkspaceOverridesDir(resolvedRoot);
  const presets = loadBundledOverrides();

  return presets.map((preset) => {
    const files = preset.files.map((item) => item.fileName);
    const installedFiles = files.filter((fileName) => fs.existsSync(path.join(targetDir, fileName)));
    return {
      stack: preset.stack,
      summary: preset.summary,
      files,
      installedFiles,
    };
  });
}

function planOverrideWrites(
  rootDir: string,
  preset: OverridePresetEntry,
  force: boolean,
): PlannedOverrideWrite[] {
  const targetDir = getWorkspaceOverridesDir(rootDir);
  const safePrefix = `${targetDir}${path.sep}`;

  return preset.files.map((file) => {
    const destPath = path.resolve(targetDir, file.fileName);
    if (!destPath.startsWith(safePrefix)) {
      throw new Error(`Refused to write override outside .specflow/overrides/: ${file.fileName}`);
    }
    const relPath = path.relative(rootDir, destPath).split(path.sep).join('/');

    if (!fs.existsSync(destPath)) {
      return { file, destPath, relPath, action: 'create' };
    }

    const existing = normalizeNewlines(fs.readFileSync(destPath, 'utf8'));
    if (existing === file.content) {
      return { file, destPath, relPath, action: 'unchanged' };
    }

    return {
      file,
      destPath,
      relPath,
      action: force ? 'overwrite' : 'conflict',
    };
  });
}

function formatDryRunBadge(action: PlannedFileAction): string {
  switch (action) {
    case 'create':
      return pc.green('WOULD CREATE   ');
    case 'overwrite':
      return pc.cyan('WOULD OVERWRITE');
    case 'unchanged':
      return pc.dim('UNCHANGED      ');
    case 'conflict':
      return pc.yellow('WOULD SKIP     ');
  }
}

function formatWriteBadge(action: PlannedFileAction): string {
  switch (action) {
    case 'create':
      return pc.green('CREATED  ');
    case 'overwrite':
      return pc.cyan('UPDATED  ');
    case 'unchanged':
      return pc.dim('UNCHANGED');
    case 'conflict':
      return pc.yellow('SKIPPED  ');
  }
}

export async function runOverride(
  stack: string | undefined,
  options: OverrideCommandOptions = {},
): Promise<number> {
  const rootDir = path.resolve(options.cwd ?? process.cwd());

  if (options.list === true) {
    const rows = collectOverrideList(rootDir);
    if (options.json === true) {
      console.log(JSON.stringify(rows, null, 2));
      return 0;
    }

    console.log(pc.bold('\nSpecFlow Bundled Stack Override Presets\n'));
    console.log(
      pc.dim(`${padRight('STACK', 22)}${padRight('OVERRIDE FILES', 34)}SUMMARY`),
    );
    console.log(pc.dim('-'.repeat(98)));

    for (const row of rows) {
      const filesText = row.files.join(', ');
      const filesCell = padRight(
        filesText.length > 32 ? `${filesText.slice(0, 29)}...` : filesText,
        34,
      );
      const summaryCell =
        row.summary.length > 42 ? `${row.summary.slice(0, 39)}...` : row.summary;
      console.log(`${pc.cyan(padRight(row.stack, 22))}${pc.bold(filesCell)}${pc.dim(summaryCell)}`);
    }

    console.log(
      pc.dim('\nInstall a preset: npx @alfifauzan/specflow override <stack> [--dry-run] [--force]\n'),
    );
    return 0;
  }

  if (!stack || stack.trim().length === 0) {
    console.error(
      pc.red(
        'Missing stack preset name. Run "npx @alfifauzan/specflow override --list" to see available presets.',
      ),
    );
    return 1;
  }

  let preset: OverridePresetEntry;
  try {
    preset = loadBundledOverride(stack.trim());
  } catch (err) {
    console.error(pc.red(err instanceof Error ? err.message : String(err)));
    return 1;
  }

  const dryRun = options.dryRun === true;
  const force = options.force === true;
  const plan = planOverrideWrites(rootDir, preset, force);
  const conflicts = plan.filter((item) => item.action === 'conflict');

  // Atomic pre-flight check: refuse without partial writes if any existing override is locally modified
  if (!dryRun && conflicts.length > 0) {
    for (const conflict of conflicts) {
      console.error(
        pc.red(
          `Refused to overwrite locally modified override at ${conflict.relPath}. Pass --force to overwrite.`,
        ),
      );
    }
    return 1;
  }

  if (dryRun) {
    console.log(
      `\n${pc.bold(pc.yellow(`SpecFlow Override Dry-Run (${preset.stack}) — no files written`))}\n`,
    );
    for (const item of plan) {
      const note =
        item.action === 'conflict'
          ? 'locally modified; pass --force to overwrite'
          : item.action === 'unchanged'
            ? 'already matches bundled preset'
            : `skill override for ${item.file.skillName}`;
      console.log(`  ${formatDryRunBadge(item.action)}  ${pc.bold(item.relPath)}  ${pc.dim(note)}`);
    }
    console.log('');
    return 0;
  }

  const targetDir = getWorkspaceOverridesDir(rootDir);
  const needsWrite = plan.some((item) => item.action === 'create' || item.action === 'overwrite');
  if (needsWrite) {
    fs.mkdirSync(targetDir, { recursive: true });
  }

  console.log(`\n${pc.bold(pc.green(`Applied SpecFlow Stack Override: ${preset.stack}`))}\n`);
  for (const item of plan) {
    if (item.action === 'create' || item.action === 'overwrite') {
      fs.writeFileSync(item.destPath, item.file.content, 'utf8');
    }
    const detail =
      item.action === 'unchanged'
        ? 'already up to date'
        : `tunes Purpose Gates for ${item.file.skillName}`;
    console.log(`  ${formatWriteBadge(item.action)}  ${pc.bold(item.relPath)}  ${pc.dim(detail)}`);
  }

  console.log(
    pc.dim('\nOverrides customize Purpose Gates only; canonical security and QA Hard Gates stay locked.\n'),
  );
  return 0;
}
