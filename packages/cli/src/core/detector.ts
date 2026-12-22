import fs from 'node:fs';
import path from 'node:path';
import type { AgentTarget, ProjectDetection } from './types.js';

interface PackageJsonShape {
  dependencies?: Record<string, unknown>;
  devDependencies?: Record<string, unknown>;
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

function detectNodeFrameworks(packageJsonPath: string): string[] {
  const detected: string[] = ['Node.js'];
  try {
    const raw = fs.readFileSync(packageJsonPath, 'utf8');
    const parsed: unknown = JSON.parse(raw);
    if (!isRecord(parsed)) {
      return detected;
    }

    const pkg = parsed as PackageJsonShape;
    const allDeps = new Set<string>([
      ...(isRecord(pkg.dependencies) ? Object.keys(pkg.dependencies) : []),
      ...(isRecord(pkg.devDependencies) ? Object.keys(pkg.devDependencies) : []),
    ]);

    if (allDeps.has('typescript')) {
      detected.push('TypeScript');
    }
    if (allDeps.has('react')) {
      detected.push('React');
    }
    if (allDeps.has('vite')) {
      detected.push('Vite');
    }
    if (allDeps.has('vue')) {
      detected.push('Vue');
    }
  } catch {
    // Gracefully fall back to generic Node.js if package.json is malformed
  }
  return detected;
}

export function detectProject(rootDir: string): ProjectDetection {
  const resolvedRoot = path.resolve(rootDir);
  const stacks: string[] = [];

  const packageJsonPath = path.join(resolvedRoot, 'package.json');
  if (fileExists(packageJsonPath)) {
    stacks.push(...detectNodeFrameworks(packageJsonPath));
  }
  if (
    fileExists(path.join(resolvedRoot, 'pyproject.toml')) ||
    fileExists(path.join(resolvedRoot, 'requirements.txt'))
  ) {
    stacks.push('Python');
  }
  if (fileExists(path.join(resolvedRoot, 'go.mod'))) {
    stacks.push('Go');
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
  if (fileExists(path.join(resolvedRoot, 'composer.json'))) {
    stacks.push('PHP');
  }

  if (stacks.length === 0) {
    stacks.push('Generic / Empty Repository');
  }

  return {
    rootDir: resolvedRoot,
    stacks,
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
