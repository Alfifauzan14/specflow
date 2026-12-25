import fs from 'node:fs';
import path from 'node:path';
import type { AgentTarget, ProjectDetection } from './types.js';

interface PackageJsonShape {
  dependencies?: Record<string, unknown>;
  devDependencies?: Record<string, unknown>;
}

interface ComposerJsonShape {
  require?: Record<string, unknown>;
  'require-dev'?: Record<string, unknown>;
}

function fileExists(filePath: string): boolean {
  try {
    return fs.existsSync(filePath);
  } catch {
    return false;
  }
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function detectNodeFrameworks(packageJsonPath: string): {
  stacks: string[];
  suggestedOverrides: string[];
} {
  const stacks: string[] = ['Node.js'];
  const suggestedOverrides: string[] = [];
  try {
    const raw = fs.readFileSync(packageJsonPath, 'utf8');
    const parsed: unknown = JSON.parse(raw);
    if (!isRecord(parsed)) {
      return { stacks, suggestedOverrides };
    }

    const pkg = parsed as PackageJsonShape;
    const allDeps = new Set<string>([
      ...(isRecord(pkg.dependencies) ? Object.keys(pkg.dependencies) : []),
      ...(isRecord(pkg.devDependencies) ? Object.keys(pkg.devDependencies) : []),
    ]);

    if (allDeps.has('typescript')) {
      stacks.push('TypeScript');
    }
    if (allDeps.has('next')) {
      stacks.push('Next.js');
      suggestedOverrides.push('nextjs-app-router');
    }
    if (allDeps.has('react')) {
      stacks.push('React');
    }
    if (allDeps.has('vite')) {
      stacks.push('Vite');
    }
    if (allDeps.has('vue')) {
      stacks.push('Vue');
    }
  } catch {
    // Gracefully fall back to generic Node.js if package.json is malformed
  }
  return { stacks, suggestedOverrides };
}

function detectPhpFrameworks(
  rootDir: string,
  composerJsonPath: string,
): { stacks: string[]; suggestedOverrides: string[] } {
  const stacks: string[] = ['PHP'];
  const suggestedOverrides: string[] = [];
  let isLaravel = fileExists(path.join(rootDir, 'artisan'));

  if (!isLaravel) {
    try {
      const raw = fs.readFileSync(composerJsonPath, 'utf8');
      const parsed: unknown = JSON.parse(raw);
      if (isRecord(parsed)) {
        const composer = parsed as ComposerJsonShape;
        const deps = new Set<string>([
          ...(isRecord(composer.require) ? Object.keys(composer.require) : []),
          ...(isRecord(composer['require-dev']) ? Object.keys(composer['require-dev']) : []),
        ]);
        if (deps.has('laravel/framework')) {
          isLaravel = true;
        }
      }
    } catch {
      // Gracefully fall back to generic PHP if composer.json is malformed
    }
  }

  if (isLaravel) {
    stacks.push('Laravel');
    suggestedOverrides.push('laravel-inertia');
  }
  return { stacks, suggestedOverrides };
}

function isFlutterProject(pubspecPath: string): boolean {
  try {
    const raw = fs.readFileSync(pubspecPath, 'utf8');
    return /^\s*flutter\s*:/m.test(raw) || /\bsdk\s*:\s*flutter\b/i.test(raw);
  } catch {
    return false;
  }
}

export function detectProject(rootDir: string): ProjectDetection {
  const resolvedRoot = path.resolve(rootDir);
  const stacks: string[] = [];
  const suggestedOverrides: string[] = [];

  const packageJsonPath = path.join(resolvedRoot, 'package.json');
  if (fileExists(packageJsonPath)) {
    const nodeResult = detectNodeFrameworks(packageJsonPath);
    stacks.push(...nodeResult.stacks);
    suggestedOverrides.push(...nodeResult.suggestedOverrides);
  }
  if (
    fileExists(path.join(resolvedRoot, 'pyproject.toml')) ||
    fileExists(path.join(resolvedRoot, 'requirements.txt'))
  ) {
    stacks.push('Python');
  }
  if (fileExists(path.join(resolvedRoot, 'go.mod'))) {
    stacks.push('Go');
    suggestedOverrides.push('go-rest-api');
  }
  if (fileExists(path.join(resolvedRoot, 'Cargo.toml'))) {
    stacks.push('Rust');
  }
  if (
    fileExists(path.join(resolvedRoot, 'pom.xml')) ||
    fileExists(path.join(resolvedRoot, 'build.gradle')) ||
    fileExists(path.join(resolvedRoot, 'build.gradle.kts'))
  ) {
    stacks.push('Java');
  }
  if (fileExists(path.join(resolvedRoot, 'Gemfile'))) {
    stacks.push('Ruby');
  }
  const composerJsonPath = path.join(resolvedRoot, 'composer.json');
  if (fileExists(composerJsonPath)) {
    const phpResult = detectPhpFrameworks(resolvedRoot, composerJsonPath);
    stacks.push(...phpResult.stacks);
    suggestedOverrides.push(...phpResult.suggestedOverrides);
  }
  const pubspecPath = path.join(resolvedRoot, 'pubspec.yaml');
  if (fileExists(pubspecPath) && isFlutterProject(pubspecPath)) {
    stacks.push('Flutter');
    suggestedOverrides.push('flutter');
  }

  if (stacks.length === 0) {
    stacks.push('Generic / Empty Repository');
  }

  return {
    rootDir: resolvedRoot,
    stacks,
    suggestedOverrides: Array.from(new Set(suggestedOverrides)).sort(),
    isGitRepo: fileExists(path.join(resolvedRoot, '.git')),
    existing: {
      claudeMd: fileExists(path.join(resolvedRoot, 'CLAUDE.md')),
      agentsMd: fileExists(path.join(resolvedRoot, 'AGENTS.md')),
      claudeDir: fileExists(path.join(resolvedRoot, '.claude')),
      claudeSettings: fileExists(path.join(resolvedRoot, '.claude', 'settings.json')),
      claudeSkillsDir: fileExists(path.join(resolvedRoot, '.claude', 'skills')),
      codexDir: fileExists(path.join(resolvedRoot, '.codex')),
      codexConfig: fileExists(path.join(resolvedRoot, '.codex', 'config.toml')),
      agentsSkillsDir: fileExists(path.join(resolvedRoot, '.agents', 'skills')),
    },
  };
}

export function detectConfiguredAgents(rootDir: string): AgentTarget[] {
  const detection = detectProject(rootDir);
  const agents: AgentTarget[] = [];

  if (
    detection.existing.claudeSkillsDir ||
    detection.existing.claudeDir ||
    detection.existing.claudeMd
  ) {
    agents.push('claude');
  }

  if (detection.existing.codexDir || detection.existing.codexConfig) {
    agents.push('codex');
  }

  if (detection.existing.agentsSkillsDir || detection.existing.agentsMd) {
    agents.push('universal');
  }

  return agents;
}
