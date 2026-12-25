export type DocSlug =
  | 'quickstart'
  | 'skills'
  | 'agents'
  | 'safety'
  | 'overrides'
  | 'doctor';

export interface DocPageMeta {
  slug: DocSlug;
  title: string;
  shortTitle: string;
  summary: string;
}

export interface StackPresetLink {
  name: string;
  files: string;
  href: string;
}

export interface CliFlagSpec {
  flag: string;
  description: string;
}

export interface CliCommandSpec {
  name: string;
  usage: string;
  summary: string;
  flags: readonly CliFlagSpec[];
  example: string;
  exitCodes: string;
}

export const CLI_GLOBAL_FLAGS: readonly CliFlagSpec[] = [
  {
    flag: '-V, --version',
    description: 'Print the installed CLI version.',
  },
  {
    flag: '-h, --help',
    description: 'Display help for the CLI or any subcommand (e.g. specflow init --help).',
  },
] as const;

export const CLI_COMMANDS: readonly CliCommandSpec[] = [
  {
    name: 'init',
    usage: 'npx @alfifauzan/specflow init [options]',
    summary:
      'Set up all 8 step-by-step skills + the built-in change-spec helper, safely add SpecFlow rules to AGENTS.md / CLAUDE.md, and configure optional safety guardrails.',
    flags: [
      {
        flag: '-y, --yes',
        description: 'Run automatically using recommended defaults (no prompts).',
      },
      {
        flag: '-t, --target <list>',
        description:
          'Choose specific AI tools (comma-separated): claude, codex, cursor, antigravity, windsurf, universal, all.',
      },
      {
        flag: '--agents <list>',
        description:
          'Legacy agent selector (claude, codex, universal). Cannot be combined with --target.',
      },
      {
        flag: '--no-guardrails',
        description: 'Skip creating .claude/settings.json and .codex/config.toml.',
      },
      {
        flag: '--dry-run',
        description: 'Preview which files would be created or updated without touching disk.',
      },
    ],
    example: 'npx @alfifauzan/specflow init --yes --target antigravity',
    exitCodes: '0 OK · 1 Error · 2 Cancelled',
  },
  {
    name: 'add <skill-name>',
    usage: 'npx @alfifauzan/specflow add <skill-name> [options]',
    summary:
      'Install or update one specific skill (deep-discover, spec-docs, db-schema, ui-system, build-slice, security-audit, verify-qa, ship-release, or change-spec) into your configured AI tool folders.',
    flags: [
      {
        flag: '-f, --force',
        description: 'Overwrite locally edited skill files without asking.',
      },
    ],
    example: 'npx @alfifauzan/specflow add security-audit --force',
    exitCodes: '0 OK · 1 Invalid ID or conflict',
  },
  {
    name: 'list',
    usage: 'npx @alfifauzan/specflow list [options]',
    summary:
      'Show all 8 workflow skills + the built-in change-spec helper, how to trigger each one (/, $, @), what files they create, and whether they are installed.',
    flags: [
      {
        flag: '--installed',
        description: 'Show only skills currently installed in this project.',
      },
      {
        flag: '--json',
        description: 'Output structured JSON for scripts and automation.',
      },
    ],
    example: 'npx @alfifauzan/specflow list --installed --json',
    exitCodes: '0 OK',
  },
  {
    name: 'doctor',
    usage: 'npx @alfifauzan/specflow doctor [options]',
    summary:
      'Run 8 automatic health checks covering skill metadata, file length limits, @AGENTS.md imports, secret-protection rules, and incomplete notes in docs/specflow/.',
    flags: [
      {
        flag: '--strict',
        description: 'Treat warnings as failures (exit code 1 — recommended for CI).',
      },
      {
        flag: '--json',
        description: 'Output check results as structured JSON.',
      },
    ],
    example: 'npx @alfifauzan/specflow doctor --strict',
    exitCodes: '0 Pass · 1 Fail (or Warn under --strict)',
  },
  {
    name: 'status',
    usage: 'npx @alfifauzan/specflow status [options]',
    summary:
      'Check docs/specflow/01-08 and CHANGELOG.md offline, show which steps passed or remain open, count remaining tasks, and suggest the next command to run.',
    flags: [
      {
        flag: '--json',
        description: 'Output project progress and next-step recommendation as JSON.',
      },
    ],
    example: 'npx @alfifauzan/specflow status --json',
    exitCodes: '0 OK',
  },
  {
    name: 'override [stack]',
    usage: 'npx @alfifauzan/specflow override [stack] [options]',
    summary:
      'Add an official framework preset (nextjs-app-router, laravel-inertia, flutter, go-rest-api) into .specflow/overrides/ offline without overwriting existing files.',
    flags: [
      {
        flag: '-l, --list',
        description: 'List all built-in framework presets.',
      },
      {
        flag: '--dry-run',
        description: 'Preview .specflow/overrides/ changes without writing to disk.',
      },
      {
        flag: '-f, --force',
        description: 'Overwrite locally modified override files in .specflow/overrides/.',
      },
      {
        flag: '--json',
        description: 'Output preset details as JSON (used with --list).',
      },
    ],
    example: 'npx @alfifauzan/specflow override nextjs-app-router --dry-run',
    exitCodes: '0 OK · 1 Invalid ID or conflict',
  },
] as const;

export const DOC_PAGES: readonly DocPageMeta[] = [
  {
    slug: 'quickstart',
    title: 'Quickstart & CLI Reference',
    shortTitle: 'Quickstart',
    summary: 'Set up SpecFlow in any project in under 20 seconds and see every CLI command and flag.',
  },
  {
    slug: 'skills',
    title: 'How the 8 Skills Work',
    shortTitle: '8-Skill Workflow',
    summary: 'See what each step does, what files it creates, and how your project moves from idea to release.',
  },
  {
    slug: 'agents',
    title: 'Using With Your AI Tool',
    shortTitle: 'AI Tools',
    summary: 'Run the exact same workflow across Claude Code (/), Codex CLI ($), Cursor, and Antigravity (@).',
  },
  {
    slug: 'safety',
    title: 'Safety & Existing Configs',
    shortTitle: 'Safety Rules',
    summary: 'How SpecFlow protects your secret files, keeps your existing configs intact, and avoids accidental releases.',
  },
  {
    slug: 'overrides',
    title: 'Framework Presets & Overrides',
    shortTitle: 'Presets & Overrides',
    summary: 'Customize SpecFlow for Next.js, Laravel, Flutter, Go, or your own team rules without modifying core skills.',
  },
  {
    slug: 'doctor',
    title: 'Health Checks & CI',
    shortTitle: 'Doctor & CI',
    summary: 'Run all 8 automatic SpecFlow checks locally or in GitHub Actions before merging pull requests.',
  },
] as const;

export const STACK_PRESET_LINKS: readonly StackPresetLink[] = [
  {
    name: 'Next.js App Router',
    files: 'ui-system.md · build-slice.md',
    href: 'https://github.com/alfifauzan14/specflow/tree/main/examples/overrides/nextjs-app-router',
  },
  {
    name: 'Laravel + Blade/Inertia',
    files: 'db-schema.md · build-slice.md',
    href: 'https://github.com/alfifauzan14/specflow/tree/main/examples/overrides/laravel-inertia',
  },
  {
    name: 'Flutter',
    files: 'ui-system.md · verify-qa.md',
    href: 'https://github.com/alfifauzan14/specflow/tree/main/examples/overrides/flutter',
  },
  {
    name: 'Go REST API',
    files: 'db-schema.md · build-slice.md',
    href: 'https://github.com/alfifauzan14/specflow/tree/main/examples/overrides/go-rest-api',
  },
] as const;

export function isValidDocSlug(candidate: string): candidate is DocSlug {
  return DOC_PAGES.some((page) => page.slug === candidate);
}
