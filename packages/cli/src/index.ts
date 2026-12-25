import { Command } from 'commander';
import pc from 'picocolors';
import { runInit } from './commands/init.js';
import { runAdd } from './commands/add.js';
import { runList } from './commands/list.js';
import { runDoctor } from './commands/doctor.js';
import { runStatus } from './commands/status.js';
import { runOverride } from './commands/override.js';

interface RawInitFlags {
  yes?: boolean;
  agents?: string;
  target?: string;
  guardrails?: boolean;
  dryRun?: boolean;
}

interface RawAddFlags {
  force?: boolean;
}

interface RawListFlags {
  installed?: boolean;
  json?: boolean;
}

interface RawDoctorFlags {
  strict?: boolean;
  json?: boolean;
}

interface RawStatusFlags {
  json?: boolean;
}

interface RawOverrideFlags {
  list?: boolean;
  dryRun?: boolean;
  force?: boolean;
  json?: boolean;
}

export function createProgram(): Command {
  const program = new Command();

  program
    .name('specflow')
    .description(
      'Plan your project before AI writes code — offline workflow CLI & skills for Claude Code, OpenAI Codex CLI, Cursor, and Antigravity.',
    )
    .version('0.2.0');

  program
    .command('init')
    .description('Initialize SpecFlow skills, merged AGENTS.md/CLAUDE.md rules, and opt-in security guardrails')
    .option('-y, --yes', 'Run non-interactively using recommended defaults')
    .option(
      '-t, --target <list>',
      'Comma-separated target agents (claude,codex,cursor,antigravity,universal,all)',
    )
    .option('--agents <list>', 'Comma-separated agent list (claude,codex,universal)')
    .option('--no-guardrails', 'Skip .claude/settings.json and .codex/config.toml guardrail configs')
    .option('--dry-run', 'Print planned file changes without writing to disk')
    .action(async (flags: RawInitFlags) => {
      const code = await runInit({
        yes: flags.yes,
        target: flags.target,
        agents: flags.agents,
        noGuardrails: flags.guardrails === false,
        dryRun: flags.dryRun,
      });
      process.exitCode = code;
    });

  program
    .command('add <skill-name>')
    .description('Install or update a single canonical SpecFlow skill into configured agent directories')
    .option('-f, --force', 'Overwrite locally modified skill files without prompting')
    .action(async (skillName: string, flags: RawAddFlags) => {
      const code = await runAdd(skillName, {
        force: flags.force,
      });
      process.exitCode = code;
    });

  program
    .command('list')
    .description(
      'Display canonical SpecFlow skills (8 core stages + built-in companion), triggers, outputs, and installation status',
    )
    .option('--installed', 'Show only skills installed in the current workspace')
    .option('--json', 'Output structured JSON')
    .action(async (flags: RawListFlags) => {
      const code = await runList({
        installed: flags.installed,
        json: flags.json,
      });
      process.exitCode = code;
    });

  program
    .command('doctor')
    .description('Audit workspace skill frontmatter, line caps, @AGENTS.md imports, and security guardrails')
    .option('--strict', 'Treat warnings as failures (exit code 1)')
    .option('--json', 'Output structured JSON')
    .action(async (flags: RawDoctorFlags) => {
      const code = await runDoctor({
        strict: flags.strict,
        json: flags.json,
      });
      process.exitCode = code;
    });

  program
    .command('status')
    .description('Inspect docs/specflow/ artifacts, Finish Gates, open tasks, and recommended next command')
    .option('--json', 'Output structured JSON')
    .action(async (flags: RawStatusFlags) => {
      const code = await runStatus({
        json: flags.json,
      });
      process.exitCode = code;
    });

  program
    .command('override [stack]')
    .description('Install a validated stack override preset into .specflow/overrides/ offline')
    .option('-l, --list', 'List all bundled stack override presets')
    .option('--dry-run', 'Preview planned .specflow/overrides/ changes without writing to disk')
    .option('-f, --force', 'Overwrite locally modified override files in .specflow/overrides/')
    .option('--json', 'Output structured JSON (with --list)')
    .action(async (stack: string | undefined, flags: RawOverrideFlags) => {
      const code = await runOverride(stack, {
        list: flags.list,
        dryRun: flags.dryRun,
        force: flags.force,
        json: flags.json,
      });
      process.exitCode = code;
    });

  return program;
}

async function main(): Promise<void> {
  const program = createProgram();
  await program.parseAsync(process.argv);
}

main().catch((err: unknown) => {
  const message = err instanceof Error ? err.message : String(err);
  console.error(pc.red(`SpecFlow CLI error: ${message}`));
  process.exitCode = 1;
});
