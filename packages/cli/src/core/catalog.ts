import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import type { ParsedFrontmatter, SkillEntry, SkillRole } from './types.js';

export const SKILL_ID_PATTERN = /^[a-z0-9-]+$/;

interface CanonicalSkillDescriptor {
  stage: string;
  name: string;
  role: SkillRole;
  outputArtifact: string;
}

export const CANONICAL_SKILL_DESCRIPTORS: readonly CanonicalSkillDescriptor[] = [
  {
    stage: '01',
    name: 'deep-discover',
    role: 'core',
    outputArtifact: 'docs/specflow/01-discovery.md',
  },
  {
    stage: '02',
    name: 'spec-docs',
    role: 'core',
    outputArtifact: '02-prd.md, 03-architecture.md, 04-tasks.md, AGENTS.md',
  },
  {
    stage: '03',
    name: 'db-schema',
    role: 'core',
    outputArtifact: 'docs/specflow/05-db-schema.md',
  },
  {
    stage: '04',
    name: 'ui-system',
    role: 'core',
    outputArtifact: 'docs/specflow/06-ui-system.md',
  },
  {
    stage: '05',
    name: 'build-slice',
    role: 'core',
    outputArtifact: 'Source code + tests + updated 04-tasks.md',
  },
  {
    stage: '06',
    name: 'security-audit',
    role: 'core',
    outputArtifact: 'docs/specflow/07-security-report.md',
  },
  {
    stage: '07',
    name: 'verify-qa',
    role: 'core',
    outputArtifact: 'docs/specflow/08-qa-checklist.md',
  },
  {
    stage: '08',
    name: 'ship-release',
    role: 'core',
    outputArtifact: 'CHANGELOG.md + release checklist',
  },
  {
    stage: '+',
    name: 'change-spec',
    role: 'companion',
    outputArtifact: 'Synced docs/specflow/01-08 + tasks',
  },
] as const;

const CANONICAL_SKILL_SET = new Set<string>(
  CANONICAL_SKILL_DESCRIPTORS.map((descriptor) => descriptor.name),
);

export function normalizeNewlines(text: string): string {
  return text.replace(/\r\n/g, '\n');
}

export function parseSkillFrontmatter(rawContent: string): ParsedFrontmatter | null {
  const normalized = normalizeNewlines(rawContent);
  const match = normalized.match(/^---\n([\s\S]*?)\n---\n?([\s\S]*)$/);
  if (!match) {
    return null;
  }

  const frontmatterBlock = match[1] ?? '';
  const body = match[2] ?? '';
  const fields: Record<string, string> = {};

  for (const line of frontmatterBlock.split('\n')) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#')) {
      continue;
    }

    const colonIndex = line.indexOf(':');
    if (colonIndex === -1) {
      return null;
    }

    const key = line.slice(0, colonIndex).trim();
    let value = line.slice(colonIndex + 1).trim();
    if (!key) {
      return null;
    }

    if (
      (value.startsWith('"') && value.endsWith('"')) ||
      (value.startsWith("'") && value.endsWith("'"))
    ) {
      value = value.slice(1, -1);
    }

    fields[key] = value;
  }

  return {
    fields,
    body,
    lineCount: normalized.split('\n').length,
    normalized,
  };
}

export function isValidSkillId(candidate: string): boolean {
  if (!candidate || candidate.includes('..') || candidate.includes('/') || candidate.includes('\\')) {
    return false;
  }
  if (!SKILL_ID_PATTERN.test(candidate)) {
    return false;
  }
  return CANONICAL_SKILL_SET.has(candidate);
}

export function assertValidSkillId(candidate: string): string {
  if (candidate.includes('..') || candidate.includes('/') || candidate.includes('\\')) {
    throw new Error(
      `Invalid skill identifier "${candidate}": path traversal or separator characters are strictly forbidden.`,
    );
  }
  if (!SKILL_ID_PATTERN.test(candidate)) {
    throw new Error(
      `Invalid skill identifier "${candidate}": skill names must match ^[a-z0-9-]+$.`,
    );
  }
  if (!CANONICAL_SKILL_SET.has(candidate)) {
    const allowed = CANONICAL_SKILL_DESCRIPTORS.map((d) => d.name).join(', ');
    throw new Error(`Unknown skill "${candidate}". Available canonical skills: ${allowed}.`);
  }
  return candidate;
}

export function resolveBundledCatalogDir(overrideDir?: string): string {
  if (overrideDir) {
    return path.resolve(overrideDir);
  }

  const currentFile = fileURLToPath(import.meta.url);
  const currentDir = path.dirname(currentFile);

  // dist/index.js -> ../catalog/skills
  // src/core/catalog.ts -> ../../catalog/skills
  const candidates = [
    path.resolve(currentDir, '../catalog/skills'),
    path.resolve(currentDir, '../../catalog/skills'),
    path.resolve(currentDir, '../../../catalog/skills'),
  ];

  for (const candidate of candidates) {
    if (fs.existsSync(candidate) && fs.statSync(candidate).isDirectory()) {
      return candidate;
    }
  }

  throw new Error(
    `Bundled SpecFlow skill catalog not found. Run "npm run sync:catalog" before building or running the CLI.`,
  );
}

function listExtraFiles(skillDir: string, baseDir: string = skillDir): string[] {
  const results: string[] = [];
  const entries = fs.readdirSync(skillDir, { withFileTypes: true });
  for (const entry of entries) {
    const fullPath = path.join(skillDir, entry.name);
    if (entry.isDirectory()) {
      results.push(...listExtraFiles(fullPath, baseDir));
    } else if (entry.isFile()) {
      const rel = path.relative(baseDir, fullPath).split(path.sep).join('/');
      if (rel !== 'SKILL.md') {
        results.push(rel);
      }
    }
  }
  return results.sort();
}

export function loadBundledSkill(skillName: string, overrideCatalogDir?: string): SkillEntry {
  const safeName = assertValidSkillId(skillName);
  const catalogDir = resolveBundledCatalogDir(overrideCatalogDir);
  const descriptor = CANONICAL_SKILL_DESCRIPTORS.find((item) => item.name === safeName);

  if (!descriptor) {
    throw new Error(`Unknown skill "${safeName}".`);
  }

  const resolvedSkillDir = path.resolve(catalogDir, safeName);
  const catalogPrefix = `${path.resolve(catalogDir)}${path.sep}`;
  if (!resolvedSkillDir.startsWith(catalogPrefix)) {
    throw new Error(`Refused to access path outside bundled catalog for "${safeName}".`);
  }

  const skillFilePath = path.join(resolvedSkillDir, 'SKILL.md');
  if (!fs.existsSync(skillFilePath)) {
    throw new Error(`Bundled skill file missing: ${skillFilePath}`);
  }

  const rawContent = normalizeNewlines(fs.readFileSync(skillFilePath, 'utf8'));
  const parsed = parseSkillFrontmatter(rawContent);
  if (!parsed) {
    throw new Error(`Bundled skill "${safeName}" contains invalid YAML frontmatter.`);
  }

  return {
    stage: descriptor.stage,
    name: descriptor.name,
    role: descriptor.role,
    description: parsed.fields.description ?? '',
    outputArtifact: descriptor.outputArtifact,
    context: parsed.fields.context ?? null,
    disableModelInvocation: parsed.fields['disable-model-invocation'] === 'true',
    lineCount: parsed.lineCount,
    dirPath: resolvedSkillDir,
    skillFilePath,
    rawContent,
    extraFiles: listExtraFiles(resolvedSkillDir),
    triggers: {
      claude: `/${descriptor.name}`,
      codex: `$${descriptor.name}`,
      universal: `@${descriptor.name}`,
    },
  };
}

export function loadBundledCatalog(overrideCatalogDir?: string): SkillEntry[] {
  const catalogDir = resolveBundledCatalogDir(overrideCatalogDir);
  return CANONICAL_SKILL_DESCRIPTORS.map((descriptor) =>
    loadBundledSkill(descriptor.name, catalogDir),
  );
}
