export interface SkillRecord {
  stage: string;
  name: string;
  role: 'core' | 'companion';
  title: string;
  description: string;
  primaryInput: string;
  outputArtifact: string;
  context: string | null;
  disableModelInvocation: boolean;
  lineCount: number;
  references: string[];
  triggers: {
    claude: string;
    codex: string;
    universal: string;
  };
  rawContent: string;
}

export type AdapterId = 'claude' | 'codex' | 'universal';
