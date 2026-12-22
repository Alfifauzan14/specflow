import fs from 'node:fs';
import path from 'node:path';
import type { MergeResult } from './types.js';
import { normalizeNewlines } from './catalog.js';

export const SPECFLOW_START_MARKER = '<!-- specflow:start -->';
export const SPECFLOW_END_MARKER = '<!-- specflow:end -->';

export const REQUIRED_CLAUDE_DENY_RULES: readonly string[] = [
  'Read(.env)',
  'Read(.env.*)',
  'Read(**/*.pem)',
  'Read(**/*.key)',
] as const;

export const DEFAULT_AGENTS_SPECFLOW_BLOCK = `${SPECFLOW_START_MARKER}
## SpecFlow Workflow Contract

This repository uses **SpecFlow** (\`docs/specflow/\`) as its version-controlled specification source of truth.

1. **Read Specifications First:** Inspect \`docs/specflow/\` before writing or modifying code. Never invent unrequested features or drift from locked specs.
2. **Follow the 8-Skill Pipeline:** Use \`deep-discover\`, \`spec-docs\`, \`db-schema\`, \`ui-system\`, \`build-slice\`, \`security-audit\`, \`verify-qa\`, and \`ship-release\` (manual only).
3. **One Vertical Slice at a Time:** Complete and test one unchecked task from \`docs/specflow/04-tasks.md\` before checking it off.
4. **Secret & Release Safety:** Never inspect \`.env\`, \`.env.*\`, \`*.pem\`, or \`*.key\` files. Never run \`git push --force\`, force-tag, or auto-publish releases without explicit human approval.
${SPECFLOW_END_MARKER}`;

export const DEFAULT_CLAUDE_SPECFLOW_BLOCK = `${SPECFLOW_START_MARKER}
## SpecFlow Claude Code Pointer

Follow all repository rules imported from \`@AGENTS.md\`.
Invoke SpecFlow skills natively with slash commands: \`/deep-discover\`, \`/spec-docs\`, \`/db-schema\`, \`/ui-system\`, \`/build-slice\`, \`/security-audit\`, \`/verify-qa\`, and \`/ship-release\` (manual only).
${SPECFLOW_END_MARKER}`;

export interface MergeOptions {
  dryRun?: boolean;
}

export interface MergeClaudeMdOptions extends MergeOptions {
  prependAgentsImport?: boolean;
}

function isPlainObject(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function writeFileEnsuringDir(filePath: string, content: string): void {
  fs.mkdirSync(path.dirname(filePath), { recursive: true });
  fs.writeFileSync(filePath, content, 'utf8');
}

function replaceOrAppendSentinelBlock(existingContent: string, sentinelBlock: string): string {
  const normalizedExisting = normalizeNewlines(existingContent);
  const startIdx = normalizedExisting.indexOf(SPECFLOW_START_MARKER);
  const endIdx = normalizedExisting.indexOf(SPECFLOW_END_MARKER);

  if (startIdx !== -1 && endIdx !== -1 && endIdx > startIdx) {
    const before = normalizedExisting.slice(0, startIdx);
    const after = normalizedExisting.slice(endIdx + SPECFLOW_END_MARKER.length);
    return `${before}${sentinelBlock}${after}`;
  }

  const trimmedEnd = normalizedExisting.replace(/\s+$/, '');
  if (trimmedEnd.length === 0) {
    return `${sentinelBlock}\n`;
  }
  return `${trimmedEnd}\n\n${sentinelBlock}\n`;
}

export function mergeAgentsMd(
  rootDir: string,
  options: MergeOptions = {},
): MergeResult {
  const filePath = path.join(path.resolve(rootDir), 'AGENTS.md');
  const dryRun = options.dryRun === true;

  if (!fs.existsSync(filePath)) {
    const content = `# AGENTS.md\n\n${DEFAULT_AGENTS_SPECFLOW_BLOCK}\n`;
    if (!dryRun) {
      writeFileEnsuringDir(filePath, content);
    }
    return {
      filePath,
      action: 'created',
      details: dryRun ? 'Would create AGENTS.md with SpecFlow contract' : 'Created AGENTS.md with SpecFlow contract',
    };
  }

  const existing = fs.readFileSync(filePath, 'utf8');
  const normalizedExisting = normalizeNewlines(existing);
  const merged = replaceOrAppendSentinelBlock(normalizedExisting, DEFAULT_AGENTS_SPECFLOW_BLOCK);

  if (merged === normalizedExisting) {
    return {
      filePath,
      action: 'unchanged',
      details: 'AGENTS.md SpecFlow block is already up to date',
    };
  }

  if (!dryRun) {
    writeFileEnsuringDir(filePath, merged);
  }

  return {
    filePath,
    action: 'merged',
    details: dryRun
      ? 'Would merge SpecFlow block into existing AGENTS.md without touching custom rules'
      : 'Merged SpecFlow block into existing AGENTS.md (custom rules preserved)',
  };
}

export function hasAgentsMdImport(content: string): boolean {
  return /^\s*@AGENTS\.md\b/m.test(normalizeNewlines(content));
}

export function mergeClaudeMd(
  rootDir: string,
  options: MergeClaudeMdOptions = {},
): MergeResult {
  const filePath = path.join(path.resolve(rootDir), 'CLAUDE.md');
  const dryRun = options.dryRun === true;
  const prependAgentsImport = options.prependAgentsImport ?? true;

  if (!fs.existsSync(filePath)) {
    const content = `@AGENTS.md\n\n${DEFAULT_CLAUDE_SPECFLOW_BLOCK}\n`;
    if (!dryRun) {
      writeFileEnsuringDir(filePath, content);
    }
    return {
      filePath,
      action: 'created',
      details: dryRun ? 'Would create CLAUDE.md importing @AGENTS.md' : 'Created CLAUDE.md importing @AGENTS.md',
    };
  }

  const existing = fs.readFileSync(filePath, 'utf8');
  const normalizedExisting = normalizeNewlines(existing);
  let nextContent = normalizedExisting;

  if (prependAgentsImport && !hasAgentsMdImport(nextContent)) {
    const trimmedStart = nextContent.replace(/^\n+/, '');
    nextContent = trimmedStart.length > 0 ? `@AGENTS.md\n\n${trimmedStart}` : '@AGENTS.md\n';
  }

  nextContent = replaceOrAppendSentinelBlock(nextContent, DEFAULT_CLAUDE_SPECFLOW_BLOCK);

  if (nextContent === normalizedExisting) {
    return {
      filePath,
      action: 'unchanged',
      details: 'CLAUDE.md is already up to date',
    };
  }

  if (!dryRun) {
    writeFileEnsuringDir(filePath, nextContent);
  }

  return {
    filePath,
    action: 'merged',
    details: dryRun
      ? 'Would merge @AGENTS.md import and SpecFlow block into CLAUDE.md'
      : 'Merged SpecFlow block into existing CLAUDE.md (custom rules preserved)',
  };
}

function buildSuggestedClaudeSettingsJson(): string {
  const suggested = {
    permissions: {
      deny: [...REQUIRED_CLAUDE_DENY_RULES],
    },
  };
  return `${JSON.stringify(suggested, null, 2)}\n`;
}

function extractJsonErrorHint(raw: string, err: unknown): string {
  const message = err instanceof Error ? err.message : String(err);
  const posMatch = message.match(/position\s+(\d+)/i);
  if (posMatch && posMatch[1]) {
    const pos = Number.parseInt(posMatch[1], 10);
    if (!Number.isNaN(pos) && pos >= 0) {
      const prefix = normalizeNewlines(raw).slice(0, pos);
      const line = prefix.split('\n').length;
      return `${message} (near line ${line})`;
    }
  }
  return message;
}

export function mergeClaudeSettings(
  rootDir: string,
  options: MergeOptions = {},
): MergeResult {
  const claudeDir = path.join(path.resolve(rootDir), '.claude');
  const filePath = path.join(claudeDir, 'settings.json');
  const suggestedPath = path.join(claudeDir, 'settings.specflow-suggested.json');
  const dryRun = options.dryRun === true;

  if (!fs.existsSync(filePath)) {
    const content = buildSuggestedClaudeSettingsJson();
    if (!dryRun) {
      writeFileEnsuringDir(filePath, content);
    }
    return {
      filePath,
      action: 'created',
      details: dryRun
        ? 'Would create .claude/settings.json with secret read deny guardrails'
        : 'Created .claude/settings.json with secret read deny guardrails',
    };
  }

  const raw = fs.readFileSync(filePath, 'utf8');
  let parsed: unknown;
  try {
    parsed = JSON.parse(raw);
  } catch (err) {
    const hint = extractJsonErrorHint(raw, err);
    if (!dryRun) {
      writeFileEnsuringDir(suggestedPath, buildSuggestedClaudeSettingsJson());
    }
    return {
      filePath,
      action: 'skipped-invalid',
      details: dryRun
        ? `Malformed JSON (${hint}); would preserve existing file and write .claude/settings.specflow-suggested.json`
        : `Malformed JSON (${hint}); preserved existing file and wrote .claude/settings.specflow-suggested.json`,
    };
  }

  if (!isPlainObject(parsed)) {
    if (!dryRun) {
      writeFileEnsuringDir(suggestedPath, buildSuggestedClaudeSettingsJson());
    }
    return {
      filePath,
      action: 'skipped-invalid',
      details: dryRun
        ? 'Root value in .claude/settings.json is not a JSON object; would write .claude/settings.specflow-suggested.json'
        : 'Root value in .claude/settings.json is not a JSON object; preserved existing file and wrote .claude/settings.specflow-suggested.json',
    };
  }

  const existingPermissions = isPlainObject(parsed.permissions)
    ? { ...parsed.permissions }
    : {};

  const existingDenyRaw = existingPermissions.deny;
  const existingDeny = Array.isArray(existingDenyRaw)
    ? existingDenyRaw.filter((entry): entry is string => typeof entry === 'string')
    : [];

  const mergedDeny = Array.from(new Set([...existingDeny, ...REQUIRED_CLAUDE_DENY_RULES]));
  const alreadyCovered =
    Array.isArray(existingDenyRaw) &&
    REQUIRED_CLAUDE_DENY_RULES.every((rule) => existingDeny.includes(rule));

  if (alreadyCovered) {
    return {
      filePath,
      action: 'unchanged',
      details: '.claude/settings.json already includes all required secret deny rules',
    };
  }

  const updatedSettings: Record<string, unknown> = {
    ...parsed,
    permissions: {
      ...existingPermissions,
      deny: mergedDeny,
    },
  };

  if (!dryRun) {
    writeFileEnsuringDir(filePath, `${JSON.stringify(updatedSettings, null, 2)}\n`);
  }

  return {
    filePath,
    action: 'merged',
    details: dryRun
      ? 'Would union-merge secret read deny rules into .claude/settings.json'
      : 'Union-merged secret read deny rules into .claude/settings.json (existing settings preserved)',
  };
}

export function findTopLevelCodexSandboxMode(tomlContent: string): string | null {
  const lines = normalizeNewlines(tomlContent).split('\n');
  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#')) {
      continue;
    }
    // Stop scanning top-level keys once a [table] section starts
    if (trimmed.startsWith('[')) {
      break;
    }
    const match = trimmed.match(/^sandbox_mode\s*=\s*(?:"([^"]*)"|'([^']*)')/);
    if (match) {
      return match[1] ?? match[2] ?? '';
    }
  }
  return null;
}

export function mergeCodexConfig(
  rootDir: string,
  options: MergeOptions = {},
): MergeResult {
  const filePath = path.join(path.resolve(rootDir), '.codex', 'config.toml');
  const dryRun = options.dryRun === true;
  const defaultSnippet = 'sandbox_mode = "workspace-write"';

  if (!fs.existsSync(filePath)) {
    const content = `# SpecFlow safe Codex sandbox guardrail\n${defaultSnippet}\n`;
    if (!dryRun) {
      writeFileEnsuringDir(filePath, content);
    }
    return {
      filePath,
      action: 'created',
      details: dryRun
        ? 'Would create .codex/config.toml with sandbox_mode = "workspace-write"'
        : 'Created .codex/config.toml with sandbox_mode = "workspace-write"',
    };
  }

  const existing = normalizeNewlines(fs.readFileSync(filePath, 'utf8'));
  const existingSandbox = findTopLevelCodexSandboxMode(existing);

  if (existingSandbox !== null) {
    return {
      filePath,
      action: 'unchanged',
      details: `Preserved existing sandbox_mode = "${existingSandbox}" in .codex/config.toml`,
    };
  }

  const hasTableHeader = /^\s*\[/m.test(existing);
  const trimmed = existing.trim();
  let merged: string;

  if (trimmed.length === 0) {
    merged = `# SpecFlow safe Codex sandbox guardrail\n${defaultSnippet}\n`;
  } else if (hasTableHeader) {
    // Keep sandbox_mode at top-level before any [section] header
    merged = `# SpecFlow safe Codex sandbox guardrail\n${defaultSnippet}\n\n${existing.replace(/^\n+/, '')}`;
  } else {
    merged = `${existing.replace(/\s+$/, '')}\n\n# SpecFlow safe Codex sandbox guardrail\n${defaultSnippet}\n`;
  }

  if (!dryRun) {
    writeFileEnsuringDir(filePath, merged);
  }

  return {
    filePath,
    action: 'merged',
    details: dryRun
      ? 'Would add sandbox_mode = "workspace-write" to .codex/config.toml'
      : 'Added sandbox_mode = "workspace-write" to .codex/config.toml',
  };
}
