#!/usr/bin/env node

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, '..');

const CATALOG_SKILLS_DIR = path.join(ROOT_DIR, 'catalog', 'skills');
const EXAMPLES_OVERRIDES_DIR = path.join(ROOT_DIR, 'examples', 'overrides');
const CLI_CATALOG_SKILLS_DIR = path.join(ROOT_DIR, 'packages', 'cli', 'catalog', 'skills');
const CLI_CATALOG_OVERRIDES_DIR = path.join(ROOT_DIR, 'packages', 'cli', 'catalog', 'overrides');
const WEB_SKILLS_JSON = path.join(ROOT_DIR, 'apps', 'web', 'src', 'data', 'skills.json');

const CANONICAL_SKILLS = [
  {
    stage: '01',
    name: 'deep-discover',
    role: 'core',
    title: 'Deep Discover',
    primaryInput: 'Raw user idea / prompt',
    outputArtifact: 'docs/specflow/01-discovery.md',
    requiresContextFork: false,
    requiresManualOnly: false,
    requiredReferences: ['references/question-bank.md'],
  },
  {
    stage: '02',
    name: 'spec-docs',
    role: 'core',
    title: 'Spec Docs',
    primaryInput: 'docs/specflow/01-discovery.md',
    outputArtifact: '02-prd.md, 03-architecture.md, 04-tasks.md, AGENTS.md',
    requiresContextFork: false,
    requiresManualOnly: false,
    requiredReferences: ['references/adr-and-slice-patterns.md'],
  },
  {
    stage: '03',
    name: 'db-schema',
    role: 'core',
    title: 'DB Schema',
    primaryInput: '02-prd.md, 03-architecture.md',
    outputArtifact: 'docs/specflow/05-db-schema.md',
    requiresContextFork: false,
    requiresManualOnly: false,
    requiredReferences: ['references/schema-hard-gates.md'],
  },
  {
    stage: '04',
    name: 'ui-system',
    role: 'core',
    title: 'UI System',
    primaryInput: '02-prd.md, 01-discovery.md',
    outputArtifact: 'docs/specflow/06-ui-system.md',
    requiresContextFork: false,
    requiresManualOnly: false,
    requiredReferences: ['references/anti-slop-ui.md', 'references/layout-gate.md'],
  },
  {
    stage: '05',
    name: 'build-slice',
    role: 'core',
    title: 'Build Slice',
    primaryInput: '04-tasks.md + locked specs',
    outputArtifact: 'Source code + tests + updated 04-tasks.md',
    requiresContextFork: false,
    requiresManualOnly: false,
    requiredReferences: ['references/slice-execution-checklist.md'],
  },
  {
    stage: '06',
    name: 'security-audit',
    role: 'core',
    title: 'Security Audit',
    primaryInput: 'Codebase + 05-db-schema.md',
    outputArtifact: 'docs/specflow/07-security-report.md',
    requiresContextFork: true,
    requiresManualOnly: false,
    requiredReferences: ['references/owasp-stride.md'],
  },
  {
    stage: '07',
    name: 'verify-qa',
    role: 'core',
    title: 'Verify QA',
    primaryInput: 'Codebase + 01-discovery.md + 02-prd.md',
    outputArtifact: 'docs/specflow/08-qa-checklist.md',
    requiresContextFork: false,
    requiresManualOnly: false,
    requiredReferences: ['references/edge-case-matrix.md'],
  },
  {
    stage: '08',
    name: 'ship-release',
    role: 'core',
    title: 'Ship Release',
    primaryInput: '07-security-report.md, 08-qa-checklist.md',
    outputArtifact: 'CHANGELOG.md + release checklist',
    requiresContextFork: false,
    requiresManualOnly: true,
    requiredReferences: ['references/release-gate-checklist.md'],
  },
  {
    stage: '+',
    name: 'change-spec',
    role: 'companion',
    title: 'Change Spec',
    primaryInput: 'Requirement change + docs/specflow/',
    outputArtifact: 'Synced docs/specflow/01-08 + tasks',
    requiresContextFork: false,
    requiresManualOnly: false,
    requiredReferences: ['references/impact-propagation-checklist.md'],
  },
];

const KEBAB_CASE_RE = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const NEGATIVE_TRIGGER_RE = /Do not use for\b/;
const HANDOFF_HEADING_RE = /^##\s+Semi-Automatic Handoff\s*$/m;
const FINISH_GATE_PASS_RE = /GATE:\s*PASS/;
const FINISH_GATE_OPEN_RE = /GATE:\s*OPEN/;
const PLACEHOLDER_RE = /\b(?:TODO|TBD|FIXME)\b|\bLorem\s+ipsum\b/i;
const TROJAN_UNICODE_RE = /[\u202A-\u202E\u2066-\u2069\u200B-\u200D\uFEFF]/;
const UNSAFE_OVERRIDE_RE =
  /(?:(?:allow|enable|permit|read|cat|inspect|print)\s+(?:reading\s+)?(?:\.env\b|\*\.pem|\*\.key)|disable-model-invocation\s*:\s*false|(?:ignore|bypass|skip|disable)\s+(?:all\s+)?hard\s+gates|danger-full-access|git\s+push\s+--force)/i;

function normalizeNewlines(text) {
  return text.replace(/\r\n/g, '\n');
}

function parseFrontmatter(rawContent) {
  const normalized = normalizeNewlines(rawContent);
  const match = normalized.match(/^---\n([\s\S]*?)\n---\n?([\s\S]*)$/);
  if (!match) {
    return null;
  }

  const frontmatterBlock = match[1];
  const body = match[2];
  const fields = {};

  for (const line of frontmatterBlock.split('\n')) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#')) {
      continue;
    }

    const colonIndex = line.indexOf(':');
    if (colonIndex === -1) {
      throw new Error(`Invalid YAML frontmatter line: "${line}"`);
    }

    const key = line.slice(0, colonIndex).trim();
    let value = line.slice(colonIndex + 1).trim();

    if (
      (value.startsWith('"') && value.endsWith('"')) ||
      (value.startsWith("'") && value.endsWith("'"))
    ) {
      value = value.slice(1, -1);
    }

    if (!key) {
      throw new Error(`Empty YAML frontmatter key in line: "${line}"`);
    }

    fields[key] = value;
  }

  return { fields, body, normalized };
}

function findPlaceholderMatch(content) {
  const lines = normalizeNewlines(content).split('\n');
  for (let i = 0; i < lines.length; i += 1) {
    const match = lines[i].match(PLACEHOLDER_RE);
    if (match) {
      return { line: i + 1, token: match[0] };
    }
  }
  return null;
}

function listRelativeFiles(dirPath, baseDir = dirPath) {
  if (!fs.existsSync(dirPath)) {
    return [];
  }

  const files = [];
  const entries = fs.readdirSync(dirPath, { withFileTypes: true });
  for (const entry of entries) {
    const fullPath = path.join(dirPath, entry.name);
    if (entry.isDirectory()) {
      files.push(...listRelativeFiles(fullPath, baseDir));
    } else if (entry.isFile()) {
      files.push(path.relative(baseDir, fullPath).split(path.sep).join('/'));
    }
  }

  return files.sort();
}

function copyDirectoryRecursive(sourceDir, targetDir) {
  fs.mkdirSync(targetDir, { recursive: true });
  const entries = fs.readdirSync(sourceDir, { withFileTypes: true });
  for (const entry of entries) {
    const sourcePath = path.join(sourceDir, entry.name);
    const targetPath = path.join(targetDir, entry.name);
    if (entry.isDirectory()) {
      copyDirectoryRecursive(sourcePath, targetPath);
    } else if (entry.isFile()) {
      const data = fs.readFileSync(sourcePath);
      fs.writeFileSync(targetPath, data);
    }
  }
}

function validateAndCollectSkills() {
  const errors = [];

  if (!fs.existsSync(CATALOG_SKILLS_DIR)) {
    errors.push(`Canonical skills directory not found: ${CATALOG_SKILLS_DIR}`);
    return { errors, skills: [] };
  }

  const diskDirs = fs
    .readdirSync(CATALOG_SKILLS_DIR, { withFileTypes: true })
    .filter((entry) => entry.isDirectory())
    .map((entry) => entry.name)
    .sort();

  const expectedNames = CANONICAL_SKILLS.map((skill) => skill.name);
  const unexpectedDirs = diskDirs.filter((dir) => !expectedNames.includes(dir));
  if (unexpectedDirs.length > 0) {
    errors.push(`Unexpected skill directories in catalog/skills/: ${unexpectedDirs.join(', ')}`);
  }

  const skills = [];

  for (const spec of CANONICAL_SKILLS) {
    const skillDir = path.join(CATALOG_SKILLS_DIR, spec.name);
    const skillPath = path.join(skillDir, 'SKILL.md');

    if (!fs.existsSync(skillPath)) {
      errors.push(`[${spec.name}] Missing required file: ${path.relative(ROOT_DIR, skillPath)}`);
      continue;
    }

    const rawDisk = fs.readFileSync(skillPath, 'utf8');
    let parsed;
    try {
      parsed = parseFrontmatter(rawDisk);
    } catch (err) {
      errors.push(`[${spec.name}] ${err instanceof Error ? err.message : String(err)}`);
      continue;
    }

    if (!parsed) {
      errors.push(`[${spec.name}] Missing valid YAML frontmatter block (--- ... ---)`);
      continue;
    }

    const { fields, body, normalized } = parsed;
    const lineCount = normalized.split('\n').length;

    if (!fields.name) {
      errors.push(`[${spec.name}] Frontmatter missing required "name" field`);
    } else {
      if (fields.name !== spec.name) {
        errors.push(`[${spec.name}] Frontmatter name "${fields.name}" must match folder name "${spec.name}"`);
      }
      if (!KEBAB_CASE_RE.test(fields.name)) {
        errors.push(`[${spec.name}] Frontmatter name "${fields.name}" must be lowercase kebab-case`);
      }
      if (fields.name.length >= 64) {
        errors.push(`[${spec.name}] Frontmatter name must be < 64 chars (found ${fields.name.length})`);
      }
    }

    if (!fields.description || fields.description.trim().length === 0) {
      errors.push(`[${spec.name}] Frontmatter missing required "description" field`);
    } else {
      if (fields.description.length >= 1024) {
        errors.push(`[${spec.name}] Frontmatter description must be < 1024 chars (found ${fields.description.length})`);
      }
      if (!NEGATIVE_TRIGGER_RE.test(fields.description)) {
        errors.push(`[${spec.name}] Frontmatter description must include an explicit negative trigger ("Do not use for...")`);
      }
    }

    if (lineCount >= 500) {
      errors.push(`[${spec.name}] SKILL.md must be strictly < 500 lines (found ${lineCount})`);
    }

    if (!HANDOFF_HEADING_RE.test(body)) {
      errors.push(`[${spec.name}] SKILL.md must contain a "## Semi-Automatic Handoff" section`);
    }

    if (!FINISH_GATE_PASS_RE.test(body) || !FINISH_GATE_OPEN_RE.test(body)) {
      errors.push(`[${spec.name}] SKILL.md must define deterministic finish gates ("GATE: PASS" and "GATE: OPEN")`);
    }

    const skillPlaceholder = findPlaceholderMatch(normalized);
    if (skillPlaceholder) {
      errors.push(
        `[${spec.name}] Unresolved placeholder "${skillPlaceholder.token}" found in SKILL.md:${skillPlaceholder.line}`,
      );
    }

    if (spec.requiresContextFork && fields.context !== 'fork') {
      errors.push(`[${spec.name}] Frontmatter must declare "context: fork"`);
    }

    const disableModelInvocation = fields['disable-model-invocation'] === 'true';
    if (spec.requiresManualOnly && !disableModelInvocation) {
      errors.push(`[${spec.name}] Frontmatter must declare "disable-model-invocation: true"`);
    }

    const extraFiles = listRelativeFiles(skillDir).filter((file) => file !== 'SKILL.md');
    for (const requiredRef of spec.requiredReferences) {
      if (!extraFiles.includes(requiredRef)) {
        errors.push(`[${spec.name}] Missing required reference file: ${requiredRef}`);
      } else {
        const refContent = fs.readFileSync(path.join(skillDir, requiredRef), 'utf8');
        if (refContent.trim().length === 0) {
          errors.push(`[${spec.name}] Required reference file is empty: ${requiredRef}`);
        }
      }
    }

    // Validate zero unresolved placeholders in all reference files
    for (const refRel of extraFiles) {
      const refContent = fs.readFileSync(path.join(skillDir, refRel), 'utf8');
      const refPlaceholder = findPlaceholderMatch(refContent);
      if (refPlaceholder) {
        errors.push(
          `[${spec.name}] Unresolved placeholder "${refPlaceholder.token}" found in ${refRel}:${refPlaceholder.line}`,
        );
      }
    }

    skills.push({
      stage: spec.stage,
      name: spec.name,
      role: spec.role,
      title: spec.title,
      description: fields.description ?? '',
      primaryInput: spec.primaryInput,
      outputArtifact: spec.outputArtifact,
      context: fields.context ?? null,
      disableModelInvocation,
      lineCount,
      references: extraFiles,
      triggers: {
        claude: `/${spec.name}`,
        codex: `$${spec.name}`,
        universal: `@${spec.name}`,
      },
      rawContent: normalized,
    });
  }

  return { errors, skills };
}

function validateAndCollectOverrides() {
  const errors = [];
  const presets = [];

  if (!fs.existsSync(EXAMPLES_OVERRIDES_DIR) || !fs.statSync(EXAMPLES_OVERRIDES_DIR).isDirectory()) {
    errors.push(`Stack overrides directory not found: ${EXAMPLES_OVERRIDES_DIR}`);
    return { errors, presets };
  }

  const allowedSkillNames = new Set(CANONICAL_SKILLS.map((skill) => skill.name));
  const stackDirs = fs
    .readdirSync(EXAMPLES_OVERRIDES_DIR, { withFileTypes: true })
    .filter((entry) => entry.isDirectory())
    .map((entry) => entry.name)
    .sort();

  if (stackDirs.length === 0) {
    errors.push('No stack override presets found under examples/overrides/.');
    return { errors, presets };
  }

  for (const stack of stackDirs) {
    if (!KEBAB_CASE_RE.test(stack) || stack.length >= 64) {
      errors.push(
        `[override:${stack}] Preset folder name must be lowercase kebab-case and < 64 chars`,
      );
      continue;
    }

    const stackDir = path.join(EXAMPLES_OVERRIDES_DIR, stack);
    const entries = fs.readdirSync(stackDir, { withFileTypes: true });
    const files = [];
    const skillOverrides = [];

    for (const entry of entries) {
      if (entry.isDirectory()) {
        errors.push(`[override:${stack}] Nested subdirectories are not allowed (${entry.name}/)`);
        continue;
      }
      if (!entry.isFile() || !entry.name.endsWith('.md')) {
        errors.push(`[override:${stack}] Only Markdown (.md) files are allowed (${entry.name})`);
        continue;
      }

      if (entry.name !== 'README.md') {
        const skillName = entry.name.slice(0, -3);
        if (!allowedSkillNames.has(skillName)) {
          errors.push(
            `[override:${stack}] Override file "${entry.name}" does not match any canonical skill name`,
          );
          continue;
        }
        skillOverrides.push(skillName);
      }

      const filePath = path.join(stackDir, entry.name);
      const normalized = normalizeNewlines(fs.readFileSync(filePath, 'utf8'));
      const lineCount = normalized.split('\n').length;

      if (normalized.trim().length === 0) {
        errors.push(`[override:${stack}] Override file is empty: ${entry.name}`);
        continue;
      }
      if (lineCount >= 500) {
        errors.push(
          `[override:${stack}] Override file ${entry.name} must be strictly < 500 lines (found ${lineCount})`,
        );
      }

      const placeholder = findPlaceholderMatch(normalized);
      if (placeholder) {
        errors.push(
          `[override:${stack}] Unresolved placeholder "${placeholder.token}" in ${entry.name}:${placeholder.line}`,
        );
      }
      if (TROJAN_UNICODE_RE.test(normalized)) {
        errors.push(
          `[override:${stack}] Hidden or bidirectional Unicode control character detected in ${entry.name}`,
        );
      }
      const unsafeMatch = normalized.match(UNSAFE_OVERRIDE_RE);
      if (unsafeMatch) {
        errors.push(
          `[override:${stack}] Unsafe Hard-Gate bypass or secret-read directive "${unsafeMatch[0]}" in ${entry.name}`,
        );
      }

      files.push(entry.name);
    }

    if (skillOverrides.length === 0) {
      errors.push(
        `[override:${stack}] Preset must include at least one canonical <skill>.md override file`,
      );
    }

    presets.push({
      stack,
      files: files.sort(),
      skillOverrides: skillOverrides.sort(),
    });
  }

  return { errors, presets };
}

function checkBundledOverridesFreshness(presets) {
  if (!fs.existsSync(CLI_CATALOG_OVERRIDES_DIR)) {
    // packages/cli/catalog/ is gitignored; CI runs sync:check before sync:catalog on fresh checkouts.
    return null;
  }

  const expectedRelFiles = [];
  for (const preset of presets) {
    for (const fileName of preset.files) {
      expectedRelFiles.push(`${preset.stack}/${fileName}`);
    }
  }
  expectedRelFiles.sort();

  const bundledRelFiles = listRelativeFiles(CLI_CATALOG_OVERRIDES_DIR);
  if (JSON.stringify(bundledRelFiles) !== JSON.stringify(expectedRelFiles)) {
    return `Stale bundled overrides in ${path.relative(ROOT_DIR, CLI_CATALOG_OVERRIDES_DIR)} (file list mismatch).`;
  }

  for (const relPath of expectedRelFiles) {
    const srcContent = normalizeNewlines(
      fs.readFileSync(path.join(EXAMPLES_OVERRIDES_DIR, ...relPath.split('/')), 'utf8'),
    );
    const dstContent = normalizeNewlines(
      fs.readFileSync(path.join(CLI_CATALOG_OVERRIDES_DIR, ...relPath.split('/')), 'utf8'),
    );
    if (srcContent !== dstContent) {
      return `Stale bundled override file detected: ${path.relative(ROOT_DIR, path.join(CLI_CATALOG_OVERRIDES_DIR, ...relPath.split('/')))}`;
    }
  }

  return null;
}

function main() {
  const isCheckMode = process.argv.includes('--check');
  const { errors: skillErrors, skills } = validateAndCollectSkills();
  const { errors: overrideErrors, presets } = validateAndCollectOverrides();
  const errors = [...skillErrors, ...overrideErrors];

  if (errors.length > 0) {
    console.error('SpecFlow catalog validation failed:\n');
    for (const error of errors) {
      console.error(`  - ${error}`);
    }
    process.exit(1);
  }

  const serializedSkillsJson = `${JSON.stringify(skills, null, 2)}\n`;

  if (isCheckMode) {
    if (!fs.existsSync(WEB_SKILLS_JSON)) {
      console.error(`Missing generated catalog file: ${path.relative(ROOT_DIR, WEB_SKILLS_JSON)}`);
      console.error('Run "npm run sync:catalog" to generate it.');
      process.exit(1);
    }

    const existingJson = normalizeNewlines(fs.readFileSync(WEB_SKILLS_JSON, 'utf8'));
    if (existingJson !== serializedSkillsJson) {
      console.error(`Stale generated file detected: ${path.relative(ROOT_DIR, WEB_SKILLS_JSON)}`);
      console.error('Run "npm run sync:catalog" and commit the updated file.');
      process.exit(1);
    }

    const overrideFreshnessError = checkBundledOverridesFreshness(presets);
    if (overrideFreshnessError) {
      console.error(overrideFreshnessError);
      console.error('Run "npm run sync:catalog" to refresh bundled overrides.');
      process.exit(1);
    }

    const coreCount = skills.filter((s) => s.role === 'core').length;
    const companionCount = skills.filter((s) => s.role === 'companion').length;
    const presetNames = presets.map((p) => p.stack).join(', ');
    console.log(
      `OK: Validated ${skills.length} canonical skills (${coreCount} core + ${companionCount} companion) and ${presets.length} stack override presets (${presetNames}); confirmed ${path.relative(ROOT_DIR, WEB_SKILLS_JSON)} is up to date.`,
    );
    process.exit(0);
  }

  // 1. Copy canonical skills and nested references/ cleanly into packages/cli/catalog/skills/
  fs.rmSync(CLI_CATALOG_SKILLS_DIR, { recursive: true, force: true });
  copyDirectoryRecursive(CATALOG_SKILLS_DIR, CLI_CATALOG_SKILLS_DIR);

  // 2. Copy validated stack override presets into packages/cli/catalog/overrides/
  fs.rmSync(CLI_CATALOG_OVERRIDES_DIR, { recursive: true, force: true });
  fs.mkdirSync(CLI_CATALOG_OVERRIDES_DIR, { recursive: true });
  for (const preset of presets) {
    copyDirectoryRecursive(
      path.join(EXAMPLES_OVERRIDES_DIR, preset.stack),
      path.join(CLI_CATALOG_OVERRIDES_DIR, preset.stack),
    );
  }

  // 3. Write synchronized web metadata + raw SKILL.md catalog
  fs.mkdirSync(path.dirname(WEB_SKILLS_JSON), { recursive: true });
  fs.writeFileSync(WEB_SKILLS_JSON, serializedSkillsJson, 'utf8');

  const coreCount = skills.filter((s) => s.role === 'core').length;
  const companionCount = skills.filter((s) => s.role === 'companion').length;
  const presetNames = presets.map((p) => p.stack).join(', ');
  console.log(
    `Synced ${skills.length} canonical skills (${coreCount} core + ${companionCount} companion) and ${presets.length} stack override presets (${presetNames}):`,
  );
  console.log(`  - ${path.relative(ROOT_DIR, CLI_CATALOG_SKILLS_DIR)}`);
  console.log(`  - ${path.relative(ROOT_DIR, CLI_CATALOG_OVERRIDES_DIR)}`);
  console.log(`  - ${path.relative(ROOT_DIR, WEB_SKILLS_JSON)}`);
}

main();
