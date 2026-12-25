import fs from 'node:fs';
import path from 'node:path';
import * as p from '@clack/prompts';
import pc from 'picocolors';
import { ALL_AGENTS, type AgentTarget, type MergeResult } from '../core/types.js';
import { detectProject } from '../core/detector.js';
import { loadBundledCatalog } from '../core/catalog.js';
import { hasAgentsMdImport, mergeAgentsMd } from '../core/merger.js';
import { applyClaudeAdapter } from '../adapters/claude.js';
import { applyCodexAdapter } from '../adapters/codex.js';
import { applyUniversalAdapter } from '../adapters/universal.js';

export interface InitCommandOptions {
  yes?: boolean;
  agents?: string;
  target?: string;
  noGuardrails?: boolean;
  dryRun?: boolean;
  cwd?: string;
}

export function parseAgentsFlag(raw: string): AgentTarget[] {
  const parts = raw
    .split(',')
    .map((entry) => entry.trim().toLowerCase())
    .filter((entry) => entry.length > 0);

  if (parts.length === 0) {
    throw new Error('The --agents flag requires at least one agent: claude, codex, universal.');
  }

  const parsed: AgentTarget[] = [];
  for (const part of parts) {
    if (part === 'claude' || part === 'codex' || part === 'universal') {
      if (!parsed.includes(part)) {
        parsed.push(part);
      }
    } else {
      throw new Error(
        `Unknown agent "${part}". Supported agents: ${ALL_AGENTS.join(', ')}.`,
      );
    }
  }
  return parsed;
}

export function parseTargetFlag(raw: string): AgentTarget[] {
  const parts = raw
    .split(',')
    .map((entry) => entry.trim().toLowerCase())
    .filter((entry) => entry.length > 0);

  if (parts.length === 0) {
    throw new Error(
      'The --target flag requires at least one target: claude, codex, cursor, antigravity, universal, all.',
    );
  }

  const parsed: AgentTarget[] = [];
  const addTarget = (agent: AgentTarget) => {
    if (!parsed.includes(agent)) {
      parsed.push(agent);
    }
  };

  for (const part of parts) {
    if (part === 'all') {
      for (const agent of ALL_AGENTS) {
        addTarget(agent);
      }
    } else if (part === 'claude') {
      addTarget('claude');
    } else if (part === 'codex') {
      addTarget('codex');
    } else if (
      part === 'cursor' ||
      part === 'antigravity' ||
      part === 'windsurf' ||
      part === 'universal'
    ) {
      addTarget('universal');
    } else {
      throw new Error(
        `Unknown target "${part}". Supported targets: claude, codex, cursor, antigravity, universal, all.`,
      );
    }
  }

  return parsed;
}

function formatActionBadge(action: MergeResult['action'], dryRun: boolean): string {
  switch (action) {
    case 'created':
      return pc.green(dryRun ? 'WOULD CREATE' : 'CREATED     ');
    case 'merged':
      return pc.cyan(dryRun ? 'WOULD MERGE ' : 'MERGED      ');
    case 'unchanged':
      return pc.dim('UNCHANGED   ');
    case 'skipped-invalid':
      return pc.yellow('SKIPPED     ');
  }
}

function buildNextCommands(agents: readonly AgentTarget[]): string[] {
  const commands: string[] = [];
  if (agents.includes('claude')) {
    commands.push('Claude Code:       /deep-discover');
  }
  if (agents.includes('codex')) {
    commands.push('OpenAI Codex CLI:  $deep-discover');
  }
  if (agents.includes('universal')) {
    commands.push('Cursor / Universal: @deep-discover');
  }
  return commands;
}

export async function runInit(options: InitCommandOptions = {}): Promise<number> {
  const rootDir = path.resolve(options.cwd ?? process.cwd());
  const dryRun = options.dryRun === true;
  const nonInteractive = options.yes === true;
  const detection = detectProject(rootDir);
  const catalog = loadBundledCatalog();

  let selectedAgents: AgentTarget[];
  let selectedSkillNames: string[];
  let enableGuardrails: boolean;
  let prependAgentsImport = true;

  if (options.target !== undefined && options.agents !== undefined) {
    console.error(pc.red('Cannot combine --target and --agents. Pass only one flag.'));
    return 1;
  }

  if (options.target !== undefined) {
    try {
      selectedAgents = parseTargetFlag(options.target);
    } catch (err) {
      console.error(pc.red(err instanceof Error ? err.message : String(err)));
      return 1;
    }
  } else if (options.agents !== undefined) {
    try {
      selectedAgents = parseAgentsFlag(options.agents);
    } catch (err) {
      console.error(pc.red(err instanceof Error ? err.message : String(err)));
      return 1;
    }
  } else {
    selectedAgents = [...ALL_AGENTS];
  }

  if (nonInteractive) {
    selectedSkillNames = catalog.map((skill) => skill.name);
    enableGuardrails = options.noGuardrails !== true;
  } else {
    p.intro(pc.bold(pc.cyan('SpecFlow Setup Wizard')));

    const existingItems: string[] = [];
    if (detection.existing.agentsMd) existingItems.push('AGENTS.md');
    if (detection.existing.claudeMd) existingItems.push('CLAUDE.md');
    if (detection.existing.claudeDir) existingItems.push('.claude/');
    if (detection.existing.codexDir) existingItems.push('.codex/');

    p.note(
      [
        `Directory: ${rootDir}`,
        `Stack:     ${detection.stacks.join(', ')}`,
        ...(detection.suggestedOverrides.length > 0
          ? [`Presets:   ${detection.suggestedOverrides.join(', ')}`]
          : []),
        `Existing:  ${existingItems.length > 0 ? existingItems.join(', ') : 'None detected'}`,
        ...(dryRun ? ['Mode:      Dry Run (no files will be written)'] : []),
      ].join('\n'),
      'Workspace Detection',
    );

    if (options.target === undefined && options.agents === undefined) {
      const agentChoice = await p.multiselect<AgentTarget>({
        message: 'Which AI coding agents would you like to configure?',
        options: [
          {
            value: 'claude',
            label: 'Claude Code',
            hint: '.claude/skills/ + CLAUDE.md + secret deny rules',
          },
          {
            value: 'codex',
            label: 'OpenAI Codex CLI',
            hint: '.agents/skills/ + AGENTS.md + workspace-write sandbox',
          },
          {
            value: 'universal',
            label: 'Cursor / Windsurf / Antigravity / Universal',
            hint: '.agents/skills/ + AGENTS.md',
          },
        ],
        initialValues: [...ALL_AGENTS],
        required: true,
      });

      if (p.isCancel(agentChoice)) {
        p.cancel('Setup cancelled. No files were modified.');
        return 2;
      }
      selectedAgents = agentChoice;
    }

    const skillChoice = await p.multiselect<string>({
      message: 'Which canonical SpecFlow skills should be installed?',
      options: catalog.map((skill) => ({
        value: skill.name,
        label:
          skill.role === 'companion'
            ? `+ ${skill.name} (built-in companion)`
            : `${skill.stage} ${skill.name}`,
        hint: skill.outputArtifact,
      })),
      initialValues: catalog.map((skill) => skill.name),
      required: true,
    });

    if (p.isCancel(skillChoice)) {
      p.cancel('Setup cancelled. No files were modified.');
      return 2;
    }
    selectedSkillNames = skillChoice;

    if (options.noGuardrails === true) {
      enableGuardrails = false;
    } else {
      const guardrailsChoice = await p.confirm({
        message: 'Enable opt-in Safe Security Guardrails? (.claude/settings.json deny rules + .codex/config.toml sandbox)',
        initialValue: true,
      });

      if (p.isCancel(guardrailsChoice)) {
        p.cancel('Setup cancelled. No files were modified.');
        return 2;
      }
      enableGuardrails = guardrailsChoice;
    }

    if (selectedAgents.includes('claude') && detection.existing.claudeMd) {
      const existingClaude = fs.readFileSync(path.join(rootDir, 'CLAUDE.md'), 'utf8');
      if (!hasAgentsMdImport(existingClaude)) {
        const importChoice = await p.confirm({
          message: 'Existing CLAUDE.md does not reference @AGENTS.md. Prepend @AGENTS.md non-destructively?',
          initialValue: true,
        });
        if (p.isCancel(importChoice)) {
          p.cancel('Setup cancelled. No files were modified.');
          return 2;
        }
        prependAgentsImport = importChoice;
      }
    }
  }

  const chosenSkills = catalog.filter((skill) => selectedSkillNames.includes(skill.name));
  const results: MergeResult[] = [];
  let sharedAgentsFilesHandled = false;
  let agentsMdHandled = false;

  if (selectedAgents.includes('codex')) {
    results.push(
      ...applyCodexAdapter(rootDir, chosenSkills, {
        guardrails: enableGuardrails,
        dryRun,
        skipSharedAgentsFiles: sharedAgentsFilesHandled,
      }),
    );
    sharedAgentsFilesHandled = true;
    agentsMdHandled = true;
  }

  if (selectedAgents.includes('universal')) {
    results.push(
      ...applyUniversalAdapter(rootDir, chosenSkills, {
        dryRun,
        skipSharedAgentsFiles: sharedAgentsFilesHandled,
      }),
    );
    sharedAgentsFilesHandled = true;
    agentsMdHandled = true;
  }

  if (selectedAgents.includes('claude')) {
    if (!agentsMdHandled) {
      results.push(mergeAgentsMd(rootDir, { dryRun }));
      agentsMdHandled = true;
    }
    results.push(
      ...applyClaudeAdapter(rootDir, chosenSkills, {
        guardrails: enableGuardrails,
        dryRun,
        prependAgentsImport,
      }),
    );
  }

  const header = dryRun
    ? pc.bold(pc.yellow('SpecFlow Dry-Run Summary (no files written)'))
    : pc.bold(pc.green('SpecFlow Initialized Successfully'));

  console.log(`\n${header}`);
  console.log(pc.dim(`Target: ${rootDir} | Stack: ${detection.stacks.join(', ')}\n`));

  for (const item of results) {
    const relPath = path.relative(rootDir, item.filePath).split(path.sep).join('/');
    console.log(`  ${formatActionBadge(item.action, dryRun)}  ${pc.bold(relPath)}  ${pc.dim(item.details)}`);
  }

  const hasInvalid = results.some((item) => item.action === 'skipped-invalid');
  if (hasInvalid) {
    console.log(
      `\n${pc.yellow('Notice:')} Existing malformed config was preserved safely. Inspect the generated .specflow-suggested.json preview.`,
    );
  }

  console.log(`\n${pc.bold('Next Step — Start Stage 01 Discovery:')}`);
  for (const line of buildNextCommands(selectedAgents)) {
    console.log(`  ${pc.cyan(line)}`);
  }
  if (detection.suggestedOverrides.length > 0) {
    console.log(`\n${pc.bold('Detected Stack Override Preset(s):')}`);
    for (const preset of detection.suggestedOverrides) {
      console.log(`  ${pc.cyan(`npx @alfifauzan/specflow override ${preset}`)}`);
    }
  }
  console.log(`  ${pc.dim('Run "npx @alfifauzan/specflow doctor" at any time to verify hygiene and guardrails.')}\n`);

  if (!nonInteractive) {
    p.outro(dryRun ? 'Dry-run complete.' : 'SpecFlow setup complete.');
  }

  return 0;
}
