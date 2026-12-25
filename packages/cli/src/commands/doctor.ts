import fs from 'node:fs';
import path from 'node:path';
import pc from 'picocolors';
import type { DoctorCheckResult } from '../core/types.js';
import {
  SKILL_ID_PATTERN,
  normalizeNewlines,
  parseSkillFrontmatter,
} from '../core/catalog.js';
import {
  REQUIRED_CLAUDE_DENY_RULES,
  findTopLevelCodexSandboxMode,
  hasAgentsMdImport,
} from '../core/merger.js';
import { getClaudeSkillsDir } from '../adapters/claude.js';
import { getAgentsSkillsDir } from '../adapters/codex.js';

export interface DoctorCommandOptions {
  strict?: boolean;
  json?: boolean;
  cwd?: string;
}

interface InstalledSkillFile {
  name: string;
  relPath: string;
  rawContent: string;
}

export interface DoctorReport {
  ok: boolean;
  summary: {
    pass: number;
    warn: number;
    fail: number;
  };
  checks: DoctorCheckResult[];
}

function collectInstalledSkillFiles(rootDir: string): InstalledSkillFile[] {
  const found: InstalledSkillFile[] = [];
  const skillRoots = [getClaudeSkillsDir(rootDir), getAgentsSkillsDir(rootDir)];

  for (const skillRoot of skillRoots) {
    if (!fs.existsSync(skillRoot)) {
      continue;
    }

    const entries = fs.readdirSync(skillRoot, { withFileTypes: true });
    for (const entry of entries) {
      if (!entry.isDirectory()) {
        continue;
      }
      const skillFile = path.join(skillRoot, entry.name, 'SKILL.md');
      if (fs.existsSync(skillFile)) {
        found.push({
          name: entry.name,
          relPath: path.relative(rootDir, skillFile).split(path.sep).join('/'),
          rawContent: normalizeNewlines(fs.readFileSync(skillFile, 'utf8')),
        });
      }
    }
  }

  return found.sort((a, b) => a.relPath.localeCompare(b.relPath));
}

function isPlainObject(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

const SPEC_PLACEHOLDER_RE = /\b(?:TODO|TBD|FIXME)\b|\bLorem\s+ipsum\b/i;
const SPEC_SLOP_BUZZWORD_RE =
  /\b(?:delve\s+into|game[\s-]changer|revolutionary|unleash|seamless\s+synergy|cutting[\s-]edge\s+paradigm|next[\s-]gen\s+ai[\s-]powered|supercharge|unlock\s+the\s+full\s+potential|harness\s+the\s+power|elevate\s+your\s+workflow)\b/i;

function scanSpecDocsQuality(rootDir: string): DoctorCheckResult {
  const specsDir = path.join(rootDir, 'docs', 'specflow');
  if (!fs.existsSync(specsDir) || !fs.statSync(specsDir).isDirectory()) {
    return {
      id: 'spec-quality',
      label: 'docs/specflow/ quality (zero placeholders & anti-slop)',
      status: 'PASS',
      details: 'No docs/specflow/ directory yet; strict quality scan armed for generated specs.',
    };
  }

  const mdFiles = fs
    .readdirSync(specsDir, { withFileTypes: true })
    .filter((entry) => entry.isFile() && entry.name.endsWith('.md'))
    .map((entry) => entry.name)
    .sort();

  if (mdFiles.length === 0) {
    return {
      id: 'spec-quality',
      label: 'docs/specflow/ quality (zero placeholders & anti-slop)',
      status: 'PASS',
      details: 'docs/specflow/ has no Markdown specs yet; quality gate armed.',
    };
  }

  const issues: string[] = [];

  for (const fileName of mdFiles) {
    const fullPath = path.join(specsDir, fileName);
    const relPath = `docs/specflow/${fileName}`;
    const lines = normalizeNewlines(fs.readFileSync(fullPath, 'utf8')).split('\n');

    for (let idx = 0; idx < lines.length; idx += 1) {
      const line = lines[idx] ?? '';
      const placeholderMatch = line.match(SPEC_PLACEHOLDER_RE);
      if (placeholderMatch) {
        issues.push(`${relPath}:${idx + 1} placeholder "${placeholderMatch[0]}"`);
      }
      const slopMatch = line.match(SPEC_SLOP_BUZZWORD_RE);
      if (slopMatch) {
        issues.push(`${relPath}:${idx + 1} buzzword "${slopMatch[0]}"`);
      }
    }
  }

  if (issues.length === 0) {
    return {
      id: 'spec-quality',
      label: 'docs/specflow/ quality (zero placeholders & anti-slop)',
      status: 'PASS',
      details: `Scanned ${mdFiles.length} spec file(s) in docs/specflow/: zero unresolved placeholders and zero AI-slop buzzwords.`,
    };
  }

  const preview = issues.slice(0, 5).join('; ');
  const overflow = issues.length > 5 ? ` (+${issues.length - 5} more)` : '';

  return {
    id: 'spec-quality',
    label: 'docs/specflow/ quality (zero placeholders & anti-slop)',
    status: 'WARN',
    details: `Quality findings in docs/specflow/: ${preview}${overflow}`,
  };
}

export function evaluateDoctorChecks(rootDir: string): DoctorCheckResult[] {
  const resolvedRoot = path.resolve(rootDir);
  const installedSkills = collectInstalledSkillFiles(resolvedRoot);
  const checks: DoctorCheckResult[] = [];

  // 1. Valid YAML frontmatter
  if (installedSkills.length === 0) {
    checks.push({
      id: 'frontmatter',
      label: 'Valid YAML frontmatter',
      status: 'FAIL',
      details: 'No installed skills found in .claude/skills/ or .agents/skills/. Run "npx @alfifauzan/specflow init".',
    });
  } else {
    const frontmatterErrors: string[] = [];
    for (const file of installedSkills) {
      const parsed = parseSkillFrontmatter(file.rawContent);
      if (!parsed) {
        frontmatterErrors.push(`${file.relPath}: missing or malformed YAML frontmatter`);
        continue;
      }
      const fmName = parsed.fields.name ?? '';
      const fmDesc = parsed.fields.description ?? '';
      if (!fmName || fmName !== file.name || !SKILL_ID_PATTERN.test(fmName) || fmName.length >= 64) {
        frontmatterErrors.push(`${file.relPath}: invalid "name" frontmatter`);
      }
      if (!fmDesc.trim() || fmDesc.length >= 1024) {
        frontmatterErrors.push(`${file.relPath}: invalid or oversized "description" frontmatter`);
      }
    }

    checks.push({
      id: 'frontmatter',
      label: 'Valid YAML frontmatter',
      status: frontmatterErrors.length === 0 ? 'PASS' : 'FAIL',
      details:
        frontmatterErrors.length === 0
          ? `Validated YAML frontmatter across ${installedSkills.length} installed skill file(s).`
          : frontmatterErrors.join('; '),
    });
  }

  // 2. Negative triggers present
  if (installedSkills.length === 0) {
    checks.push({
      id: 'negative-triggers',
      label: 'Negative triggers present',
      status: 'FAIL',
      details: 'Cannot verify negative triggers because no skills are installed.',
    });
  } else {
    const missingNegative: string[] = [];
    for (const file of installedSkills) {
      const parsed = parseSkillFrontmatter(file.rawContent);
      const description = parsed?.fields.description ?? '';
      if (!/do not use/i.test(description)) {
        missingNegative.push(file.relPath);
      }
    }
    checks.push({
      id: 'negative-triggers',
      label: 'Negative triggers present',
      status: missingNegative.length === 0 ? 'PASS' : 'FAIL',
      details:
        missingNegative.length === 0
          ? 'Every installed skill declares an explicit negative trigger ("Do not use...").'
          : `Missing negative trigger in: ${missingNegative.join(', ')}`,
    });
  }

  // 3. < 500 line limit
  if (installedSkills.length === 0) {
    checks.push({
      id: 'line-limit',
      label: 'Skill line cap (< 500 lines)',
      status: 'WARN',
      details: 'No installed skills to measure.',
    });
  } else {
    const oversized: string[] = [];
    for (const file of installedSkills) {
      const lineCount = file.rawContent.split('\n').length;
      if (lineCount >= 500) {
        oversized.push(`${file.relPath} (${lineCount} lines)`);
      }
    }
    checks.push({
      id: 'line-limit',
      label: 'Skill line cap (< 500 lines)',
      status: oversized.length === 0 ? 'PASS' : 'FAIL',
      details:
        oversized.length === 0
          ? 'All installed SKILL.md files are strictly under 500 lines.'
          : `Exceeded 500-line cap: ${oversized.join(', ')}`,
    });
  }

  // 4. CLAUDE.md imports @AGENTS.md
  const hasInstalledSkills = installedSkills.length > 0;
  const claudeMdPath = path.join(resolvedRoot, 'CLAUDE.md');
  const claudeDirExists = fs.existsSync(path.join(resolvedRoot, '.claude'));
  const claudeConfigured = fs.existsSync(claudeMdPath) || claudeDirExists;
  if (fs.existsSync(claudeMdPath)) {
    const claudeContent = fs.readFileSync(claudeMdPath, 'utf8');
    if (hasAgentsMdImport(claudeContent)) {
      checks.push({
        id: 'claude-md-import',
        label: 'CLAUDE.md imports @AGENTS.md',
        status: 'PASS',
        details: 'CLAUDE.md imports @AGENTS.md cleanly.',
      });
    } else {
      checks.push({
        id: 'claude-md-import',
        label: 'CLAUDE.md imports @AGENTS.md',
        status: 'FAIL',
        details: 'CLAUDE.md exists but does not import @AGENTS.md.',
      });
    }
  } else if (claudeDirExists) {
    checks.push({
      id: 'claude-md-import',
      label: 'CLAUDE.md imports @AGENTS.md',
      status: 'FAIL',
      details: '.claude/ directory exists but root CLAUDE.md is missing.',
    });
  } else if (hasInstalledSkills) {
    checks.push({
      id: 'claude-md-import',
      label: 'CLAUDE.md imports @AGENTS.md',
      status: 'PASS',
      details: 'Not applicable (Claude Code adapter not configured in this workspace).',
    });
  } else {
    checks.push({
      id: 'claude-md-import',
      label: 'CLAUDE.md imports @AGENTS.md',
      status: 'WARN',
      details: 'CLAUDE.md not configured (Claude Code adapter not initialized).',
    });
  }

  // 5. .claude/settings.json secret deny rules
  const claudeSettingsPath = path.join(resolvedRoot, '.claude', 'settings.json');
  if (!fs.existsSync(claudeSettingsPath)) {
    if (claudeConfigured) {
      checks.push({
        id: 'claude-secret-deny',
        label: '.claude/settings.json secret deny rules',
        status: 'WARN',
        details: '.claude/settings.json not found; secret read deny guardrails are not active.',
      });
    } else if (hasInstalledSkills) {
      checks.push({
        id: 'claude-secret-deny',
        label: '.claude/settings.json secret deny rules',
        status: 'PASS',
        details: 'Not applicable (Claude Code adapter not configured in this workspace).',
      });
    } else {
      checks.push({
        id: 'claude-secret-deny',
        label: '.claude/settings.json secret deny rules',
        status: 'WARN',
        details: '.claude/settings.json not found; secret read deny guardrails are not active.',
      });
    }
  } else {
    try {
      const parsed: unknown = JSON.parse(fs.readFileSync(claudeSettingsPath, 'utf8'));
      if (!isPlainObject(parsed)) {
        checks.push({
          id: 'claude-secret-deny',
          label: '.claude/settings.json secret deny rules',
          status: 'FAIL',
          details: '.claude/settings.json root value must be a JSON object.',
        });
      } else {
        const permissions = isPlainObject(parsed.permissions) ? parsed.permissions : {};
        const denyList = Array.isArray(permissions.deny)
          ? permissions.deny.filter((entry): entry is string => typeof entry === 'string')
          : [];
        const missingRules = REQUIRED_CLAUDE_DENY_RULES.filter((rule) => !denyList.includes(rule));
        if (missingRules.length === 0) {
          checks.push({
            id: 'claude-secret-deny',
            label: '.claude/settings.json secret deny rules',
            status: 'PASS',
            details: 'All 4 secret read deny rules (.env, .env.*, *.pem, *.key) are active.',
          });
        } else {
          checks.push({
            id: 'claude-secret-deny',
            label: '.claude/settings.json secret deny rules',
            status: 'WARN',
            details: `Missing deny rules in .claude/settings.json: ${missingRules.join(', ')}`,
          });
        }
      }
    } catch (err) {
      checks.push({
        id: 'claude-secret-deny',
        label: '.claude/settings.json secret deny rules',
        status: 'FAIL',
        details: `Malformed JSON in .claude/settings.json: ${err instanceof Error ? err.message : String(err)}`,
      });
    }
  }

  // 6. .codex/config.toml sandbox mode
  const codexDirExists = fs.existsSync(path.join(resolvedRoot, '.codex'));
  const codexConfigPath = path.join(resolvedRoot, '.codex', 'config.toml');
  if (!fs.existsSync(codexConfigPath)) {
    if (codexDirExists) {
      checks.push({
        id: 'codex-sandbox',
        label: '.codex/config.toml sandbox mode',
        status: 'WARN',
        details: '.codex/config.toml not found; Codex workspace-write sandbox is not configured.',
      });
    } else if (hasInstalledSkills) {
      checks.push({
        id: 'codex-sandbox',
        label: '.codex/config.toml sandbox mode',
        status: 'PASS',
        details: 'Not applicable (OpenAI Codex CLI adapter not configured in this workspace).',
      });
    } else {
      checks.push({
        id: 'codex-sandbox',
        label: '.codex/config.toml sandbox mode',
        status: 'WARN',
        details: '.codex/config.toml not found; Codex workspace-write sandbox is not configured.',
      });
    }
  } else {
    const tomlContent = fs.readFileSync(codexConfigPath, 'utf8');
    const sandboxMode = findTopLevelCodexSandboxMode(tomlContent);
    if (sandboxMode === 'workspace-write' || sandboxMode === 'read-only') {
      checks.push({
        id: 'codex-sandbox',
        label: '.codex/config.toml sandbox mode',
        status: 'PASS',
        details: `Safe Codex sandbox active (sandbox_mode = "${sandboxMode}").`,
      });
    } else if (sandboxMode === 'danger-full-access') {
      checks.push({
        id: 'codex-sandbox',
        label: '.codex/config.toml sandbox mode',
        status: 'FAIL',
        details: 'Unsafe sandbox_mode = "danger-full-access" detected in .codex/config.toml.',
      });
    } else {
      checks.push({
        id: 'codex-sandbox',
        label: '.codex/config.toml sandbox mode',
        status: 'WARN',
        details: 'No top-level sandbox_mode defined in .codex/config.toml.',
      });
    }
  }

  // 7. ship-release manual lock
  const shipReleaseFiles = installedSkills.filter((file) => file.name === 'ship-release');
  if (shipReleaseFiles.length === 0) {
    checks.push({
      id: 'ship-release-lock',
      label: 'ship-release manual lock',
      status: 'WARN',
      details: 'ship-release skill is not installed.',
    });
  } else {
    const unlocked: string[] = [];
    for (const file of shipReleaseFiles) {
      const parsed = parseSkillFrontmatter(file.rawContent);
      if (parsed?.fields['disable-model-invocation'] !== 'true') {
        unlocked.push(file.relPath);
      }
    }
    checks.push({
      id: 'ship-release-lock',
      label: 'ship-release manual lock',
      status: unlocked.length === 0 ? 'PASS' : 'FAIL',
      details:
        unlocked.length === 0
          ? 'ship-release enforces disable-model-invocation: true.'
          : `Missing "disable-model-invocation: true" in: ${unlocked.join(', ')}`,
    });
  }

  // 8. docs/specflow/ unresolved placeholders & AI-slop buzzwords
  checks.push(scanSpecDocsQuality(resolvedRoot));

  return checks;
}

export function buildDoctorReport(rootDir: string, strict = false): DoctorReport {
  const checks = evaluateDoctorChecks(rootDir);
  const summary = {
    pass: checks.filter((c) => c.status === 'PASS').length,
    warn: checks.filter((c) => c.status === 'WARN').length,
    fail: checks.filter((c) => c.status === 'FAIL').length,
  };
  const ok = summary.fail === 0 && (!strict || summary.warn === 0);
  return { ok, summary, checks };
}

export async function runDoctor(options: DoctorCommandOptions = {}): Promise<number> {
  const rootDir = path.resolve(options.cwd ?? process.cwd());
  const strict = options.strict === true;
  const report = buildDoctorReport(rootDir, strict);

  if (options.json === true) {
    console.log(JSON.stringify(report, null, 2));
    return report.ok ? 0 : 1;
  }

  console.log(pc.bold('\nSpecFlow Workspace Doctor\n'));
  for (const check of report.checks) {
    const badge =
      check.status === 'PASS'
        ? pc.green('PASS')
        : check.status === 'WARN'
          ? pc.yellow('WARN')
          : pc.red('FAIL');
    console.log(`  [${badge}] ${pc.bold(check.label)}`);
    console.log(`         ${pc.dim(check.details)}`);
  }

  console.log(
    `\nSummary: ${pc.green(`${report.summary.pass} passed`)}, ${pc.yellow(`${report.summary.warn} warning(s)`)}, ${pc.red(`${report.summary.fail} failed`)}${strict ? pc.dim(' (strict mode)') : ''}\n`,
  );

  return report.ok ? 0 : 1;
}
