import { useEffect, useState } from 'react';
import { Check, Copy, Pause, Play, Terminal } from 'lucide-react';
import {
  AUTO_ADVANCE_MS,
  WORKFLOW_AGENTS,
  WORKFLOW_STEPS,
  type WorkflowAgentId,
} from '../data/workflow';
import { AntigravityLogo, ClaudeLogo, CodexLogo, CursorLogo } from './BrandLogos';
import { Reveal } from './Reveal';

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
      {/* Desktop horizontal flowing dashed SVG connector + moving signal dot */}
      <div className="hidden w-12 shrink-0 items-center justify-center self-center md:flex" aria-hidden="true">
        <svg viewBox="0 0 56 24" className="h-6 w-12 overflow-visible">
          <line
            x1="2"
            y1="12"
            x2="45"
            y2="12"
            stroke="#C9D0D8"
            strokeWidth="1.5"
            strokeDasharray="4 4"
            className="dash-flow-x"
          />
          <circle cx="0" cy="12" r="3.2" fill={accent} className="signal-dot-x" />
          <polygon points="54,12 45,7.5 45,16.5" fill={accent} />
        </svg>
      </div>

      {/* Mobile vertical downward flowing dashed SVG connector + moving signal dot */}
      <div className="flex h-8 w-full items-center justify-center md:hidden" aria-hidden="true">
        <svg viewBox="0 0 24 36" className="h-8 w-6 overflow-visible">
          <line
            x1="12"
            y1="2"
            x2="12"
            y2="25"
            stroke="#C9D0D8"
            strokeWidth="1.5"
            strokeDasharray="4 4"
            className="dash-flow-y"
          />
          <circle cx="12" cy="0" r="3" fill={accent} className="signal-dot-y" />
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
            <Reveal variant="masked-heading">
              <h2 className="text-2xl font-bold tracking-tight text-[#181C20] sm:text-3xl">
                Four stages, zero drift.
              </h2>
            </Reveal>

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

          <Reveal delayMs={60}>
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
          </Reveal>
        </div>

        {/* Interactive Pipeline Card */}
        <Reveal delayMs={80}>
          <div className="overflow-hidden rounded-xl border border-[#E5E7EB] bg-[#FFFFFF]">
            {/* 4-Step Horizontal Tabs */}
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

            {/* Smooth GPU-Composited Top Progress Rail */}
            <div className="h-[3px] w-full overflow-hidden bg-[#E5E7EB]" aria-hidden="true">
              <div
                className="h-full w-full origin-left transition-transform duration-75 ease-linear"
                style={{
                  transform: `scaleX(${isPlaying ? Math.max(0.01, progress / 100) : 1})`,
                  backgroundColor: currentStep.accent,
                }}
              />
            </div>

            {/* Equal-Height 3-Card Pipeline Stage: Vertical Stack (< md), Equal-Height Row (md+) */}
            <div className="border-b border-[#E5E7EB] bg-[#F6F7F8] p-4 sm:p-6 md:p-8">
              <div
                key={`${currentStep.id}-${agentId}-nodes`}
                className="step-fade-in flex flex-col items-stretch gap-1 md:flex-row md:items-stretch md:gap-0"
              >
                {/* Node 1: Input */}
                <div className="surface-card flex min-w-0 w-full flex-1 flex-col justify-between overflow-hidden rounded-xl border border-[#E5E7EB] bg-[#FFFFFF] p-5 hover:border-[#181C20]">
                  <div>
                    <p className="font-mono text-[11px] font-medium text-[#5A626A]">Input</p>
                    <p className="mt-1 text-base font-semibold text-[#181C20]">
                      {currentStep.inputTitle}
                    </p>
                  </div>
                  <div className="mt-4 space-y-1.5">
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

                {/* Node 2: Active Skill Stage */}
                <div
                  className="surface-card flex min-w-0 w-full flex-[1.15] flex-col justify-between overflow-hidden rounded-xl border-2 bg-[#FFFFFF] p-5"
                  style={{ borderColor: currentStep.accent }}
                >
                  <div>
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

                    <div className="mt-4 flex flex-wrap gap-1.5">
                      {currentStep.activeSkills.map((skill) => (
                        <code
                          key={`${activeAgent.id}-${skill}`}
                          className="cmd-swap break-words rounded border border-[#E5E7EB] bg-[#F6F7F8] px-2.5 py-1 font-mono text-xs font-semibold text-[#181C20]"
                        >
                          {activeAgent.prefix}
                          {skill}
                        </code>
                      ))}
                    </div>
                  </div>

                  <p className="mt-4 break-words border-t border-[#E5E7EB] pt-3 font-mono text-[11px] text-[#5A626A]">
                    {activeAgent.rulesFile}
                  </p>
                </div>

                <FlowConnector accent={currentStep.accent} />

                {/* Node 3: Locked Output Artifact */}
                <div className="surface-card flex min-w-0 w-full flex-1 flex-col justify-between overflow-hidden rounded-xl border border-[#181C20] bg-[#FFFFFF] p-5">
                  <div>
                    <p className="font-mono text-[11px] font-semibold text-[#2A8C6A]">
                      Locked Artifact
                    </p>
                    <p className="mt-1 text-base font-semibold text-[#181C20]">
                      {currentStep.outputTitle}
                    </p>
                  </div>
                  <div className="mt-4 space-y-1.5">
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

            {/* Concise Explanation & Polished Command Copy Box */}
            <div key={`${currentStep.id}-${agentId}`} className="step-fade-in bg-[#FFFFFF] p-5 sm:p-6">
              <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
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
                  <div className="rounded-xl border border-[#E5E7EB] bg-[#F6F7F8] p-3.5">
                    <div className="flex min-h-[38px] items-center gap-2 rounded-md border border-[#E5E7EB] bg-[#FFFFFF] px-3 py-2 font-mono text-xs text-[#181C20]">
                      <Terminal
                        className="h-3.5 w-3.5 shrink-0 text-[#2A8C6A]"
                        strokeWidth={1.5}
                      />
                      <code
                        key={activeCommand}
                        className="cmd-swap min-w-0 flex-1 whitespace-pre-wrap break-words font-semibold leading-snug"
                      >
                        {activeCommand}
                      </code>
                    </div>
                    <button
                      type="button"
                      onClick={handleCopyCommand}
                      aria-live="polite"
                      className={`tactile-btn mt-2.5 inline-flex h-11 min-h-[44px] w-full items-center justify-center gap-2 whitespace-nowrap rounded-lg border px-3 font-mono text-xs font-semibold ${
                        copied
                          ? 'border-[#2A8C6A] bg-[#2A8C6A] text-[#FFFFFF]'
                          : 'border-[#181C20] bg-[#181C20] text-[#FFFFFF] hover:border-[#2A8C6A] hover:bg-[#2A8C6A]'
                      }`}
                    >
                      {copied ? (
                        <>
                          <Check className="h-3.5 w-3.5" strokeWidth={1.5} />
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
        </Reveal>
      </div>
    </section>
  );
}
