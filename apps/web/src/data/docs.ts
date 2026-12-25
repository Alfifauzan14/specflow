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
      'Install all 8 core skills + built-in change-spec companion, merge AGENTS.md / CLAUDE.md between sentinel markers, and configure opt-in security guardrails.',
    flags: [
      {
        flag: '-y, --yes',
        description: 'Run non-interactively using recommended defaults.',
      },
      {
        flag: '-t, --target <list>',
        description:
          'Comma-separated targets: claude, codex, cursor, antigravity, windsurf, universal, all.',
      },
      {
        flag: '--agents <list>',
        description:
          'Legacy agent selector (claude, codex, universal). Cannot be combined with --target.',
      },
      {
        flag: '--no-guardrails',
        description: 'Skip generating .claude/settings.json and .codex/config.toml.',
      },
      {
        flag: '--dry-run',
        description: 'Preview planned file creations and merges without writing to disk.',
      },
    ],
    example: 'npx @alfifauzan/specflow init --yes --target antigravity',
    exitCodes: '0 OK · 1 Error · 2 Cancelled',
  },
  {
    name: 'add <skill-name>',
    usage: 'npx @alfifauzan/specflow add <skill-name> [options]',
    summary:
      'Install or update one allowlisted skill (deep-discover, spec-docs, db-schema, ui-system, build-slice, security-audit, verify-qa, ship-release, change-spec) into configured agent directories.',
    flags: [
      {
        flag: '-f, --force',
        description: 'Overwrite locally modified skill files without prompting.',
      },
    ],
    example: 'npx @alfifauzan/specflow add security-audit --force',
    exitCodes: '0 OK · 1 Invalid ID or conflict',
  },
  {
    name: 'list',
    usage: 'npx @alfifauzan/specflow list [options]',
    summary:
      'Display all 8 core stages + built-in change-spec companion, native triggers (/, $, @), output artifacts, and installation status.',
    flags: [
      {
        flag: '--installed',
        description: 'Show only skills currently installed in this workspace.',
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
      'Run 8 deterministic, adapter-aware checks covering YAML frontmatter, < 500 line caps, @AGENTS.md imports, secret-read guardrails, and docs/specflow/ hygiene.',
    flags: [
      {
        flag: '--strict',
        description: 'Treat warnings as failures (exit code 1 — recommended in CI).',
      },
      {
        flag: '--json',
        description: 'Output structured audit results as JSON.',
      },
    ],
    example: 'npx @alfifauzan/specflow doctor --strict',
    exitCodes: '0 Pass · 1 Fail (or Warn under --strict)',
  },
  {
    name: 'status',
    usage: 'npx @alfifauzan/specflow status [options]',
    summary:
      'Inspect docs/specflow/01-08 and CHANGELOG.md offline, parse GATE: PASS / GATE: OPEN verdicts, count open task checkboxes, and suggest the next skill command.',
    flags: [
      {
        flag: '--json',
        description: 'Output pipeline progress and next-command recommendation as JSON.',
      },
    ],
    example: 'npx @alfifauzan/specflow status --json',
    exitCodes: '0 OK',
  },
  {
    name: 'override [stack]',
    usage: 'npx @alfifauzan/specflow override [stack] [options]',
    summary:
      'Install a validated stack override preset (nextjs-app-router, laravel-inertia, flutter, go-rest-api) into .specflow/overrides/ offline with atomic conflict checks.',
    flags: [
      {
        flag: '-l, --list',
        description: 'List all bundled stack override presets.',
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
        description: 'Output bundled preset metadata as JSON (used with --list).',
      },
    ],
    example: 'npx @alfifauzan/specflow override nextjs-app-router --dry-run',
    exitCodes: '0 OK · 1 Invalid ID or conflict',
  },
] as const;

export const DOC_PAGES: readonly DocPageMeta[] = [
  {
    slug: 'quickstart',
    title: 'Quickstart & Installation',
    shortTitle: 'Quickstart',
    summary: 'Initialize SpecFlow in any git repository in under 20 seconds with zero global installs.',
  },
  {
    slug: 'skills',
    title: '8-Skill Pipeline Deep Dive',
    shortTitle: '8-Skill Pipeline',
    summary: 'Explore every canonical stage, input/output contract, Hard Gate, and finish gate.',
  },
  {
    slug: 'agents',
    title: 'Cross-Agent Usage',
    shortTitle: 'Cross-Agent Usage',
    summary: 'Invoke identical canonical skills across Claude Code (/), Codex CLI ($), Cursor, and Antigravity (@).',
  },
  {
    slug: 'safety',
    title: 'Safety & Non-Destructive Merging',
    shortTitle: 'Safety & Merging',
    summary: 'How sentinel blocks, JSON union merges, malformed-config fallbacks, and traversal whitelists protect your repo.',
  },
  {
    slug: 'overrides',
    title: 'Project Overrides (.specflow/overrides/)',
    shortTitle: 'Overrides',
    summary: 'Tune Purpose Gates per repository without forking canonical skills or relaxing Hard Gates.',
  },
  {
    slug: 'doctor',
    title: 'CLI Doctor & CI Integration',
    shortTitle: 'Doctor & CI',
    summary: 'Run all 8 deterministic SpecFlow audits locally and in GitHub Actions with --strict.',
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
