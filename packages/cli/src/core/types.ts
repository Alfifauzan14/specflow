export type AgentTarget = 'claude' | 'codex' | 'universal';

export const ALL_AGENTS: readonly AgentTarget[] = ['claude', 'codex', 'universal'] as const;

export type MergeAction = 'created' | 'merged' | 'unchanged' | 'skipped-invalid';

export interface MergeResult {
  filePath: string;
  action: MergeAction;
  details: string;
}

export interface ParsedFrontmatter {
  fields: Record<string, string>;
  body: string;
  lineCount: number;
  normalized: string;
}

export type SkillRole = 'core' | 'companion';

export interface SkillEntry {
  stage: string;
  name: string;
  role: SkillRole;
  description: string;
  outputArtifact: string;
  context: string | null;
  disableModelInvocation: boolean;
  lineCount: number;
  dirPath: string;
  skillFilePath: string;
  rawContent: string;
  extraFiles: string[];
  triggers: {
    claude: string;
    codex: string;
    universal: string;
  };
}

export interface OverridePresetFile {
  fileName: string;
  skillName: string;
  sourcePath: string;
  content: string;
}

export interface OverridePresetEntry {
  stack: string;
  dirPath: string;
  summary: string;
  files: OverridePresetFile[];
}

export interface ProjectDetection {
  rootDir: string;
  stacks: string[];
  suggestedOverrides: string[];
  isGitRepo: boolean;
  existing: {
    claudeMd: boolean;
    agentsMd: boolean;
    claudeDir: boolean;
    claudeSettings: boolean;
    claudeSkillsDir: boolean;
    codexDir: boolean;
    codexConfig: boolean;
    agentsSkillsDir: boolean;
  };
}

export type DoctorStatus = 'PASS' | 'WARN' | 'FAIL';

export interface DoctorCheckResult {
  id: string;
  label: string;
  status: DoctorStatus;
  details: string;
}
