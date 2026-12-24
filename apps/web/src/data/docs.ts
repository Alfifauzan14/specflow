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
