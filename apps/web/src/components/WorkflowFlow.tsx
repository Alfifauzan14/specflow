import { useEffect, useState } from 'react';
import { Check, Copy, Pause, Play, Terminal } from 'lucide-react';
import type { AdapterId } from '../types/skill';
import { ClaudeLogo, CodexLogo, CursorLogo } from './BrandLogos';

interface WorkflowStep {
  id: string;
  num: string;
  label: string;
  headline: string;
  skillCommand: string;
  inputNode: string;
  engineNode: string;
  outputNode: string;
  outputPath: string;
  accent: '#2A8C6A' | '#E86A4A';
  bullets: readonly [string, string, string];
}

const ADAPTERS: ReadonlyArray<{
  id: AdapterId;
  label: string;
  prefix: string;
  rulesFile: string;
}> = [
  { id: 'claude', label: 'Claude', prefix: '/', rulesFile: 'CLAUDE.md -> @AGENTS.md' },
  { id: 'codex', label: 'Codex', prefix: '$', rulesFile: 'AGENTS.md + .codex/config.toml' },
  { id: 'universal', label: 'Universal', prefix: '@', rulesFile: 'AGENTS.md + .agents/skills/' },
] as const;

const WORKFLOW_STEPS: readonly WorkflowStep[] = [
  {
    id: 'discover',
    num: '01',
    label: 'Discover',
    headline: 'Interview the root problem before writing code',
    skillCommand: 'deep-discover',
    inputNode: 'Raw Idea',
    engineNode: 'deep-discover',
    outputNode: '01-discovery.md',
    outputPath: 'docs/specflow/01-discovery.md',
    accent: '#2A8C6A',
    bullets: [
      'Runs 3–5 focused questions per round with senior recommended defaults.',
      'Locks personas, data invariants, failure modes, and explicit v1.0 non-goals.',
      'Never writes speculative application code during discovery.',
    ],
  },
  {
    id: 'specify',
    num: '02',
    label: 'Specify',
    headline: 'Compile discovery answers into version-controlled blueprints',
    skillCommand: 'spec-docs',
    inputNode: '01-discovery.md',
    engineNode: 'spec-docs + schema + ui',
    outputNode: '02..06 Specs + AGENTS.md',
    outputPath: 'docs/specflow/02-prd.md -> 06-ui-system.md',
    accent: '#2A8C6A',
    bullets: [
      'Generates traceable PRD, architecture, atomic vertical-slice tasks, and AGENTS.md.',
      'Locks database keys, CHECK constraints, and integer-cent money rules in 05-db-schema.md.',
      'Defines flat WCAG 2.1 AA design tokens and empty/loading/error states in 06-ui-system.md.',
    ],
  },
  {
    id: 'build',
    num: '03',
    label: 'Build',
    headline: 'Ship strictly one atomic vertical slice at a time',
    skillCommand: 'build-slice',
    inputNode: '04-tasks.md',
    engineNode: 'build-slice',
    outputNode: 'Code + Passing Tests',
    outputPath: 'src/ + tests/ + updated 04-tasks.md',
    accent: '#2A8C6A',
    bullets: [
      'Reads locked specs first so every file path, flag, and token stays drift-free.',
      'Implements exactly one unchecked task without refactoring unrelated modules.',
      'Checks off the task only after strict typecheck, build, and tests exit 0.',
    ],
  },
  {
    id: 'verify-ship',
    num: '04',
    label: 'Verify & Ship',
    headline: 'Forked security audit, QA traceability, and manual release gate',
    skillCommand: 'security-audit',
    inputNode: 'Verified Slices',
    engineNode: 'audit + qa + release',
    outputNode: '07..08 + CHANGELOG.md',
    outputPath: '07-security-report.md -> 08-qa-checklist.md -> CHANGELOG.md',
    accent: '#E86A4A',
    bullets: [
      'Runs security-audit inside an isolated context: fork review with severity ratings.',
      'Maps every discovery edge case to real test commands in 08-qa-checklist.md.',
      'Blocks ship-release via disable-model-invocation: true until a human approves.',
    ],
  },
] as const;

const AUTO_ADVANCE_MS = 5200;

export function WorkflowFlow() {
  const [adapter, setAdapter] = useState<AdapterId>('claude');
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

  const activeAdapter = ADAPTERS.find((item) => item.id === adapter) ?? ADAPTERS[0]!;
  const currentStep = WORKFLOW_STEPS[stepIdx] ?? WORKFLOW_STEPS[0]!;
  const activeCommand =
    currentStep.id === 'verify-ship'
      ? `${activeAdapter.prefix}security-audit  &&  ${activeAdapter.prefix}verify-qa  &&  /ship-release`
      : `${activeAdapter.prefix}${currentStep.skillCommand}`;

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
    <section id="workflow" className="border-b border-[#E3DFD6] bg-[#FAF8F4] py-14 sm:py-20">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="mb-8 flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <p className="font-mono text-xs uppercase tracking-[0.14em] text-[#2A8C6A]">
              4-STAGE AUTOMATED WORKFLOW
            </p>
            <h2 className="mt-1.5 text-2xl font-bold tracking-tight text-[#1E242B] sm:text-3xl">
              From raw prompt to verified release — zero drift
            </h2>
          </div>

          {/* Adapter Switcher with Authentic Brand SVGs + Play/Pause */}
          <div className="flex flex-wrap items-center gap-2">
            {ADAPTERS.map((item) => {
              const active = item.id === adapter;
              return (
                <button
                  key={item.id}
                  type="button"
                  aria-pressed={active}
                  onClick={() => {
                    setAdapter(item.id);
                    setCopied(false);
                  }}
                  className={`tactile-btn inline-flex h-10 items-center gap-2 whitespace-nowrap rounded-lg border px-3 font-mono text-xs font-medium ${
                    active
                      ? 'border-[#1E242B] bg-[#1E242B] text-[#FAF8F4]'
                      : 'border-[#E3DFD6] bg-[#FFFFFF] text-[#1E242B] hover:border-[#1E242B]'
                  }`}
                >
                  {item.id === 'claude' && <ClaudeLogo className="h-3.5 w-3.5 shrink-0" />}
                  {item.id === 'codex' && (
                    <CodexLogo
                      className={`h-3.5 w-3.5 shrink-0 ${active ? 'text-[#FAF8F4]' : 'text-[#1E242B]'}`}
                    />
                  )}
                  {item.id === 'universal' && (
                    <CursorLogo
                      className={`h-3.5 w-3.5 shrink-0 ${active ? 'text-[#FAF8F4]' : 'text-[#1E242B]'}`}
                    />
                  )}
                  <span>
                    {item.label} {item.prefix}
                  </span>
                </button>
              );
            })}

            <button
              type="button"
              aria-pressed={isPlaying}
              onClick={() => setIsPlaying((prev) => !prev)}
              className="tactile-btn inline-flex h-10 items-center gap-1.5 whitespace-nowrap rounded-lg border border-[#E3DFD6] bg-[#FFFFFF] px-3 font-mono text-xs font-medium text-[#5C646D] hover:border-[#1E242B] hover:text-[#1E242B]"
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

        {/* Light-Mode Interactive Card */}
        <div className="overflow-hidden rounded-xl border border-[#E3DFD6] bg-[#FFFFFF]">
          {/* 4-Step Tab Bar */}
          <div className="grid grid-cols-2 gap-2 border-b border-[#E3DFD6] p-3 sm:grid-cols-4">
            {WORKFLOW_STEPS.map((step, idx) => {
              const active = idx === stepIdx;
              return (
                <button
                  key={step.id}
                  type="button"
                  aria-pressed={active}
                  onClick={() => handleSelectStep(idx)}
                  className={`tactile-btn flex h-12 items-center justify-center gap-2 whitespace-nowrap rounded-lg border px-3 font-mono text-xs font-semibold ${
                    active
                      ? step.accent === '#E86A4A'
                        ? 'border-[#E86A4A] bg-[#E86A4A] text-[#FFFFFF]'
                        : 'border-[#2A8C6A] bg-[#2A8C6A] text-[#FFFFFF]'
                      : 'border-[#E3DFD6] bg-[#FAF8F4] text-[#5C646D] hover:border-[#1E242B] hover:text-[#1E242B]'
                  }`}
                >
                  <span>{step.num}</span>
                  <span>{step.label}</span>
                </button>
              );
            })}
          </div>

          {/* Smooth Auto-Advance Progress Track */}
          <div className="h-1 w-full bg-[#E3DFD6]" aria-hidden="true">
            <div
              className="h-full transition-[width] duration-75 ease-linear"
              style={{
                width: `${isPlaying ? progress : 100}%`,
                backgroundColor: currentStep.accent,
              }}
            />
          </div>

          {/* Light #EFECE4 Animated SVG Signal Flow Stage */}
          <div className="border-b border-[#E3DFD6] bg-[#EFECE4] px-4 py-6 sm:px-8 sm:py-8">
            <svg
              viewBox="0 0 880 160"
              className="mx-auto h-auto w-full max-w-4xl"
              role="img"
              aria-label={`Animated workflow circuit for stage ${currentStep.num} ${currentStep.label}`}
            >
              {/* Static track lines */}
              <line x1="184" y1="80" x2="296" y2="80" stroke="#E3DFD6" strokeWidth="3" />
              <line x1="484" y1="80" x2="596" y2="80" stroke="#E3DFD6" strokeWidth="3" />

              {/* Animated dashed SVG signal paths */}
              <line
                x1="184"
                y1="80"
                x2="296"
                y2="80"
                stroke={currentStep.accent}
                strokeWidth="3"
                className="signal-dash"
              />
              <line
                x1="484"
                y1="80"
                x2="596"
                y2="80"
                stroke={currentStep.accent}
                strokeWidth="3"
                className="signal-dash"
              />

              {/* Directional solid arrow tips */}
              <polygon points="296,80 286,74 286,86" fill={currentStep.accent} />
              <polygon points="596,80 586,74 586,86" fill={currentStep.accent} />

              {/* Node 1: Input */}
              <g>
                <rect
                  x="16"
                  y="38"
                  width="168"
                  height="84"
                  rx="8"
                  fill="#FFFFFF"
                  stroke="#E3DFD6"
                  strokeWidth="1.5"
                />
                <text
                  x="32"
                  y="66"
                  fill="#5C646D"
                  fontFamily="JetBrains Mono, monospace"
                  fontSize="11"
                  fontWeight="600"
                >
                  INPUT
                </text>
                <text
                  x="32"
                  y="96"
                  fill="#1E242B"
                  fontFamily="Inter, sans-serif"
                  fontSize="15"
                  fontWeight="600"
                >
                  {currentStep.inputNode}
                </text>
              </g>

              {/* Node 2: Active Skill Engine */}
              <g>
                <rect
                  x="296"
                  y="28"
                  width="188"
                  height="104"
                  rx="8"
                  fill="#FFFFFF"
                  stroke={currentStep.accent}
                  strokeWidth="2"
                />
                <rect x="312" y="46" width="8" height="8" fill={currentStep.accent} />
                <text
                  x="328"
                  y="54"
                  fill={currentStep.accent}
                  fontFamily="JetBrains Mono, monospace"
                  fontSize="11"
                  fontWeight="700"
                >
                  {`STAGE ${currentStep.num} · ${activeAdapter.label.toUpperCase()}`}
                </text>
                <text
                  x="312"
                  y="86"
                  fill="#1E242B"
                  fontFamily="JetBrains Mono, monospace"
                  fontSize="14"
                  fontWeight="700"
                >
                  {currentStep.engineNode}
                </text>
                <text
                  x="312"
                  y="112"
                  fill="#5C646D"
                  fontFamily="JetBrains Mono, monospace"
                  fontSize="10.5"
                >
                  {activeAdapter.rulesFile}
                </text>
              </g>

              {/* Node 3: Persistent Markdown Artifact */}
              <g>
                <rect
                  x="596"
                  y="38"
                  width="268"
                  height="84"
                  rx="8"
                  fill="#FAF8F4"
                  stroke="#1E242B"
                  strokeWidth="1.5"
                />
                <text
                  x="612"
                  y="66"
                  fill="#2A8C6A"
                  fontFamily="JetBrains Mono, monospace"
                  fontSize="11"
                  fontWeight="600"
                >
                  LOCKED ARTIFACT
                </text>
                <text
                  x="612"
                  y="96"
                  fill="#1E242B"
                  fontFamily="JetBrains Mono, monospace"
                  fontSize="14"
                  fontWeight="600"
                >
                  {currentStep.outputNode}
                </text>
              </g>
            </svg>
          </div>

          {/* Concise Light-Mode Explanation Card */}
          <div key={`${currentStep.id}-${adapter}`} className="step-fade-in bg-[#FAF8F4] p-5 sm:p-6">
            <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-x-3 gap-y-1 font-mono text-xs">
                  <span style={{ color: currentStep.accent }} className="font-semibold">
                    STAGE {currentStep.num}
                  </span>
                  <span className="text-[#E3DFD6]">|</span>
                  <span className="break-words text-[#5C646D]">{currentStep.outputPath}</span>
                </div>
                <h3 className="mt-2 text-lg font-semibold text-[#1E242B] sm:text-xl">
                  {currentStep.headline}
                </h3>

                <ul className="mt-4 space-y-2.5 text-sm leading-relaxed text-[#5C646D]">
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

              {/* One-Click Native Command Copy Box (Light Surface) */}
              <div className="w-full shrink-0 lg:w-80">
                <p className="mb-2 font-mono text-[11px] uppercase tracking-wider text-[#5C646D]">
                  Invoke in {activeAdapter.label}
                </p>
                <div className="rounded-lg border border-[#E3DFD6] bg-[#FFFFFF] p-3">
                  <div className="flex items-start gap-2 font-mono text-xs text-[#1E242B]">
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
                    className="tactile-btn mt-3 inline-flex h-10 w-full items-center justify-center gap-2 whitespace-nowrap rounded-md border border-[#E3DFD6] bg-[#FAF8F4] px-3 font-mono text-xs font-medium text-[#1E242B] hover:border-[#2A8C6A] hover:text-[#2A8C6A]"
                  >
                    {copied ? (
                      <>
                        <Check className="h-3.5 w-3.5 text-[#2A8C6A]" strokeWidth={1.5} />
                        <span>Copied Command</span>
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
