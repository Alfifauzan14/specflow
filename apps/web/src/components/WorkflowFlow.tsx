import { useEffect, useState } from 'react';
import { Check, Copy, Pause, Play, Terminal } from 'lucide-react';
import { AntigravityLogo, ClaudeLogo, CodexLogo, CursorLogo } from './BrandLogos';

type WorkflowAgentId = 'claude' | 'codex' | 'cursor' | 'antigravity';

interface WorkflowAgent {
  id: WorkflowAgentId;
  label: string;
  prefix: string;
  rulesFile: string;
}

interface WorkflowStep {
  id: string;
  num: string;
  label: string;
  headline: string;
  skillCommand: string;
  inputTitle: string;
  inputFiles: readonly string[];
  activeSkills: readonly string[];
  outputTitle: string;
  outputFiles: readonly string[];
  accent: '#2A8C6A' | '#E86A4A';
  bullets: readonly [string, string, string];
}

const WORKFLOW_AGENTS: readonly WorkflowAgent[] = [
  { id: 'claude', label: 'Claude', prefix: '/', rulesFile: 'CLAUDE.md -> @AGENTS.md' },
  { id: 'codex', label: 'Codex', prefix: '$', rulesFile: 'AGENTS.md + config.toml' },
  { id: 'cursor', label: 'Cursor', prefix: '@', rulesFile: 'AGENTS.md + .agents/' },
  { id: 'antigravity', label: 'Antigravity', prefix: '@', rulesFile: 'AGENTS.md + .agents/' },
] as const;

const WORKFLOW_STEPS: readonly WorkflowStep[] = [
  {
    id: 'discover',
    num: '01',
    label: 'Discover',
    headline: 'Lock actors, invariants, and failure modes first.',
    skillCommand: 'deep-discover',
    inputTitle: 'Product Prompt',
    inputFiles: ['Raw feature idea', 'Domain constraints'],
    activeSkills: ['deep-discover'],
    outputTitle: 'Discovery Brief',
    outputFiles: ['docs/specflow/01-discovery.md'],
    accent: '#2A8C6A',
    bullets: [
      '3–5 focused questions per round with senior recommended defaults.',
      'Locks RBAC, idempotency, failure mitigations, and explicit non-goals.',
      'Hard gate: zero code written during discovery.',
    ],
  },
  {
    id: 'specify',
    num: '02',
    label: 'Specify',
    headline: 'Compile discovery into versioned engineering specs.',
    skillCommand: 'spec-docs',
    inputTitle: 'Locked Discovery',
    inputFiles: ['01-discovery.md'],
    activeSkills: ['spec-docs', 'db-schema', 'ui-system'],
    outputTitle: 'Blueprint Suite',
    outputFiles: ['02-prd.md · 03-architecture.md', '04-tasks.md · 05-db-schema.md', '06-ui-system.md · AGENTS.md'],
    accent: '#2A8C6A',
    bullets: [
      'Writes PRD, ADR trade-off architecture, atomic tasks, and AGENTS.md.',
      'Enforces integer-cent money and CHECK constraints in 05-db-schema.md.',
      'Locks accessible tokens and 3-viewport layout gates in 06-ui-system.md.',
    ],
  },
  {
    id: 'build',
    num: '03',
    label: 'Build',
    headline: 'Ship strictly one unchecked vertical slice at a time.',
    skillCommand: 'build-slice',
    inputTitle: 'Atomic Task Queue',
    inputFiles: ['04-tasks.md', 'Locked specs 01–06'],
    activeSkills: ['build-slice'],
    outputTitle: 'Verified Slice',
    outputFiles: ['Working src/ + unit tests', 'Checked-off 04-tasks.md'],
    accent: '#2A8C6A',
    bullets: [
      'Reads locked specs before touching a single source file.',
      'Enforces empty, loading, and error handling with zero placeholders.',
      'Ticks the task checkbox only after build and unit tests pass.',
    ],
  },
  {
    id: 'verify-ship',
    num: '04',
    label: 'Verify & Ship',
    headline: 'Forked audit, 1-to-1 QA, and manual release gate.',
    skillCommand: 'security-audit',
    inputTitle: 'Completed Slices',
    inputFiles: ['Passing build + tests'],
    activeSkills: ['security-audit', 'verify-qa', 'ship-release'],
    outputTitle: 'Release Artifacts',
    outputFiles: ['07-security-report.md', '08-qa-checklist.md', 'CHANGELOG.md (manual gate)'],
    accent: '#E86A4A',
    bullets: [
      'Isolated context: fork STRIDE audit with file:line patches.',
      '1-to-1 traceability mapping discovery edge cases to executed tests.',
      'Manual-only /ship-release blocks push until a human approves.',
    ],
  },
] as const;

const AUTO_ADVANCE_MS = 5200;

function AgentBadgeIcon({ id, active }: { id: WorkflowAgentId; active: boolean }) {
  const mono = active ? 'text-[#FFFFFF]' : 'text-[#181C20]';
  switch (id) {
    case 'claude':
      return <ClaudeLogo className="h-4 w-4 shrink-0" />;
    case 'codex':
      return <CodexLogo className={`h-4 w-4 shrink-0 ${mono}`} />;
    case 'cursor':
      return <CursorLogo className={`h-4 w-4 shrink-0 ${mono}`} />;
    case 'antigravity':
      return <AntigravityLogo className={`h-4 w-4 shrink-0 ${mono}`} />;
  }
}

function FlowConnector({ accent }: { accent: string }) {
  return (
    <>
      {/* Desktop horizontal animated light-pulse beam */}
      <div className="hidden w-12 shrink-0 items-center justify-center md:flex" aria-hidden="true">
        <svg viewBox="0 0 56 24" className="h-6 w-14 overflow-hidden">
          <line x1="2" y1="12" x2="46" y2="12" stroke="#D1D5DB" strokeWidth="1.5" />
          <g className="flow-beam-x">
            <rect x="0" y="10.25" width="16" height="3.5" rx="1.75" fill={accent} />
          </g>
          <polygon points="54,12 45,7.5 45,16.5" fill={accent} />
        </svg>
      </div>

      {/* Mobile vertical downward animated light-pulse beam */}
      <div className="flex h-8 w-full items-center justify-center md:hidden" aria-hidden="true">
        <svg viewBox="0 0 24 36" className="h-8 w-6 overflow-hidden">
          <line x1="12" y1="2" x2="12" y2="26" stroke="#D1D5DB" strokeWidth="1.5" />
          <g className="flow-beam-y">
            <rect x="10.25" y="0" width="3.5" height="12" rx="1.75" fill={accent} />
          </g>
          <polygon points="12,34 7.5,25 16.5,25" fill={accent} />
        </svg>
      </div>
    </>
  );
}

export function WorkflowFlow() {
  const [agentId, setAgentId] = useState<WorkflowAgentId>('claude');
  const [stepIdx, setStepIdx] = useState(0);
  const [isPlaying, setIsPlaying] = useState(() => {
    if (typeof window === 'undefined') {
      return true;
    }
    return !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  });
  const [progress, setProgress] = useState(0);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!isPlaying) {
      return;
    }

    const tickMs = 50;
    const stepIncrement = (tickMs / AUTO_ADVANCE_MS) * 100;

    const timer = window.setInterval(() => {
      setProgress((prev) => {
        const next = prev + stepIncrement;
        if (next >= 100) {
          setStepIdx((currentStep) => (currentStep + 1) % WORKFLOW_STEPS.length);
          return 0;
        }
        return next;
      });
    }, tickMs);

    return () => window.clearInterval(timer);
  }, [isPlaying]);

  const handleSelectStep = (idx: number) => {
    setStepIdx(idx);
    setProgress(0);
    setCopied(false);
  };

  const activeAgent = WORKFLOW_AGENTS.find((item) => item.id === agentId) ?? WORKFLOW_AGENTS[0]!;
  const currentStep = WORKFLOW_STEPS[stepIdx] ?? WORKFLOW_STEPS[0]!;
  const activeCommand =
    currentStep.id === 'verify-ship'
      ? `${activeAgent.prefix}security-audit && ${activeAgent.prefix}verify-qa`
      : `${activeAgent.prefix}${currentStep.skillCommand}`;

  const handleCopyCommand = async () => {
    try {
      await navigator.clipboard.writeText(activeCommand);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  };

  return (
    <section id="workflow" className="border-b border-[#E5E7EB] bg-[#FFFFFF] py-12 sm:py-16">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="mb-6 flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
          <div className="flex items-center justify-between gap-3 lg:block">
            <h2 className="text-2xl font-bold tracking-tight text-[#181C20] sm:text-3xl">
              Four stages, zero drift.
            </h2>

            {/* Compact Play/Pause on mobile right beside heading */}
            <button
              type="button"
              aria-pressed={isPlaying}
              onClick={() => setIsPlaying((prev) => !prev)}
              className="tactile-btn inline-flex min-h-[44px] items-center justify-center gap-1.5 whitespace-nowrap rounded-lg border border-[#E5E7EB] bg-[#F6F7F8] px-3 font-mono text-xs font-medium text-[#5A626A] hover:border-[#181C20] hover:text-[#181C20] lg:hidden"
            >
              {isPlaying ? (
                <>
                  <Pause className="h-3.5 w-3.5" strokeWidth={1.5} />
                  <span>Pause</span>
                </>
              ) : (
                <>
                  <Play className="h-3.5 w-3.5" strokeWidth={1.5} />
                  <span>Play</span>
                </>
              )}
            </button>
          </div>

          {/* Crisp 2x2 agent grid on mobile (375px), clean inline row on desktop */}
          <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center">
            <div className="grid w-full grid-cols-2 gap-2.5 sm:flex sm:w-auto sm:items-center">
              {WORKFLOW_AGENTS.map((item) => {
                const active = item.id === agentId;
                return (
                  <button
                    key={item.id}
                    type="button"
                    aria-pressed={active}
                    onClick={() => {
                      setAgentId(item.id);
                      setCopied(false);
                    }}
                    className={`tactile-btn inline-flex min-h-[44px] items-center justify-center gap-2 whitespace-nowrap rounded-lg border px-3 font-mono text-xs font-medium ${
                      active
                        ? 'border-[#181C20] bg-[#181C20] text-[#FFFFFF]'
                        : 'border-[#E5E7EB] bg-[#FFFFFF] text-[#181C20] hover:border-[#181C20]'
                    }`}
                  >
                    <AgentBadgeIcon id={item.id} active={active} />
                    <span>{item.label}</span>
                  </button>
                );
              })}
            </div>

            <button
              type="button"
              aria-pressed={isPlaying}
              onClick={() => setIsPlaying((prev) => !prev)}
              className="tactile-btn hidden min-h-[44px] items-center justify-center gap-1.5 whitespace-nowrap rounded-lg border border-[#E5E7EB] bg-[#F6F7F8] px-3 font-mono text-xs font-medium text-[#5A626A] hover:border-[#181C20] hover:text-[#181C20] lg:inline-flex"
            >
              {isPlaying ? (
                <>
                  <Pause className="h-3.5 w-3.5" strokeWidth={1.5} />
                  <span>Pause</span>
                </>
              ) : (
                <>
                  <Play className="h-3.5 w-3.5" strokeWidth={1.5} />
                  <span>Auto-Play</span>
                </>
              )}
            </button>
          </div>
        </div>

        {/* Interactive Pipeline Card */}
        <div className="overflow-hidden rounded-xl border border-[#E5E7EB] bg-[#FFFFFF]">
          {/* 4-Step Tabs */}
          <div className="grid grid-cols-2 gap-2 border-b border-[#E5E7EB] p-3 sm:grid-cols-4">
            {WORKFLOW_STEPS.map((step, idx) => {
              const active = idx === stepIdx;
              return (
                <button
                  key={step.id}
                  type="button"
                  aria-pressed={active}
                  onClick={() => handleSelectStep(idx)}
                  className={`tactile-btn flex min-h-[46px] items-center justify-center gap-2 whitespace-nowrap rounded-lg border px-3 font-mono text-xs font-semibold ${
                    active
                      ? step.accent === '#E86A4A'
                        ? 'border-[#E86A4A] bg-[#E86A4A] text-[#FFFFFF]'
                        : 'border-[#2A8C6A] bg-[#2A8C6A] text-[#FFFFFF]'
                      : 'border-[#E5E7EB] bg-[#F6F7F8] text-[#5A626A] hover:border-[#181C20] hover:text-[#181C20]'
                  }`}
                >
                  <span>{step.num}</span>
                  <span>{step.label}</span>
                </button>
              );
            })}
          </div>

          {/* Smooth Auto-Advance Track */}
          <div className="h-1 w-full bg-[#E5E7EB]" aria-hidden="true">
            <div
              className="h-full transition-[width] duration-75 ease-linear"
              style={{
                width: `${isPlaying ? progress : 100}%`,
                backgroundColor: currentStep.accent,
              }}
            />
          </div>

          {/* Responsive 3-Card Pipeline Stage: Vertical Stack (< md), Horizontal Row (md+) */}
          <div className="border-b border-[#E5E7EB] bg-[#F6F7F8] p-4 sm:p-6 md:p-8">
            <div
              key={`${currentStep.id}-${agentId}-nodes`}
              className="step-fade-in flex flex-col items-stretch gap-1 md:flex-row md:items-center md:gap-0"
            >
              {/* Node 1: Input */}
              <div className="min-w-0 w-full flex-1 overflow-hidden rounded-xl border border-[#E5E7EB] bg-[#FFFFFF] p-4 sm:p-5">
                <p className="font-mono text-[11px] font-medium text-[#5A626A]">Input</p>
                <p className="mt-1 text-base font-semibold text-[#181C20]">
                  {currentStep.inputTitle}
                </p>
                <div className="mt-3 space-y-1.5">
                  {currentStep.inputFiles.map((file) => (
                    <div
                      key={file}
                      className="break-words rounded border border-[#E5E7EB] bg-[#F6F7F8] px-2.5 py-1.5 font-mono text-xs text-[#5A626A]"
                    >
                      {file}
                    </div>
                  ))}
                </div>
              </div>

              <FlowConnector accent={currentStep.accent} />

              {/* Node 2: Active Skill Engine (Elevated Center Card with Pulsing Status Dot) */}
              <div
                className="min-w-0 w-full flex-[1.2] overflow-hidden rounded-xl border-2 bg-[#FFFFFF] p-4 shadow-sm transition-transform duration-200 sm:p-5 md:-translate-y-0.5"
                style={{ borderColor: currentStep.accent }}
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex min-w-0 items-center gap-2 font-mono text-xs font-semibold">
                    <span
                      className="status-dot-pulse inline-block h-2.5 w-2.5 shrink-0 rounded-sm"
                      style={{ backgroundColor: currentStep.accent }}
                      aria-hidden="true"
                    />
                    <span style={{ color: currentStep.accent }} className="truncate">
                      Stage {currentStep.num} · {activeAgent.label}
                    </span>
                  </div>
                  <AgentBadgeIcon id={activeAgent.id} active={false} />
                </div>

                <div className="mt-3 flex flex-wrap gap-1.5">
                  {currentStep.activeSkills.map((skill) => (
                    <code
                      key={skill}
                      className="break-words rounded border border-[#E5E7EB] bg-[#F6F7F8] px-2.5 py-1 font-mono text-xs font-semibold text-[#181C20]"
                    >
                      {activeAgent.prefix}
                      {skill}
                    </code>
                  ))}
                </div>

                <p className="mt-3 break-words font-mono text-[11px] text-[#5A626A]">
                  {activeAgent.rulesFile}
                </p>
              </div>

              <FlowConnector accent={currentStep.accent} />

              {/* Node 3: Locked Output Artifact */}
              <div className="min-w-0 w-full flex-1 overflow-hidden rounded-xl border border-[#181C20] bg-[#FFFFFF] p-4 sm:p-5">
                <p className="font-mono text-[11px] font-semibold text-[#2A8C6A]">Locked Artifact</p>
                <p className="mt-1 text-base font-semibold text-[#181C20]">
                  {currentStep.outputTitle}
                </p>
                <div className="mt-3 space-y-1.5">
                  {currentStep.outputFiles.map((file) => (
                    <div
                      key={file}
                      className="break-words rounded border border-[#E5E7EB] bg-[#F6F7F8] px-2.5 py-1.5 font-mono text-xs text-[#181C20]"
                    >
                      {file}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Concise Explanation & Command Copy */}
          <div key={`${currentStep.id}-${agentId}`} className="step-fade-in bg-[#FFFFFF] p-5 sm:p-6">
            <div className="flex flex-col gap-5 lg:flex-row lg:items-start lg:justify-between">
              <div className="min-w-0 flex-1">
                <h3 className="text-lg font-semibold text-[#181C20]">{currentStep.headline}</h3>
                <ul className="mt-3 space-y-2 text-sm text-[#5A626A]">
                  {currentStep.bullets.map((bullet) => (
                    <li key={bullet} className="flex items-start gap-2.5">
                      <span
                        className="mt-2 inline-block h-1.5 w-1.5 shrink-0"
                        style={{ backgroundColor: currentStep.accent }}
                        aria-hidden="true"
                      />
                      <span>{bullet}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="w-full shrink-0 lg:w-80">
                <div className="rounded-lg border border-[#E5E7EB] bg-[#F6F7F8] p-3">
                  <div className="flex items-start gap-2 font-mono text-xs text-[#181C20]">
                    <Terminal
                      className="mt-0.5 h-4 w-4 shrink-0 text-[#2A8C6A]"
                      strokeWidth={1.5}
                    />
                    <code className="min-w-0 flex-1 whitespace-pre-wrap break-words leading-relaxed">
                      {activeCommand}
                    </code>
                  </div>
                  <button
                    type="button"
                    onClick={handleCopyCommand}
                    className="tactile-btn mt-3 inline-flex min-h-[44px] w-full items-center justify-center gap-2 whitespace-nowrap rounded-md border border-[#E5E7EB] bg-[#FFFFFF] px-3 font-mono text-xs font-medium text-[#181C20] hover:border-[#2A8C6A] hover:text-[#2A8C6A]"
                  >
                    {copied ? (
                      <>
                        <Check className="h-3.5 w-3.5 text-[#2A8C6A]" strokeWidth={1.5} />
                        <span>Copied</span>
                      </>
                    ) : (
                      <>
                        <Copy className="h-3.5 w-3.5" strokeWidth={1.5} />
                        <span>Copy Command</span>
                      </>
                    )}
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
