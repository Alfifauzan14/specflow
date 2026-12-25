import { useEffect, useState } from 'react';
import { ArrowRight, Check, Copy, FileCode2, X } from 'lucide-react';
import rawSkillsData from '../data/skills.json';
import { SKILL_OVERVIEW_COPY } from '../data/landing';
import type { SkillRecord } from '../types/skill';
import { AntigravityLogo, ClaudeLogo, CodexLogo, CursorLogo } from './BrandLogos';
import { Reveal } from './Reveal';

const SKILLS: readonly SkillRecord[] = rawSkillsData as SkillRecord[];
const CORE_SKILLS: readonly SkillRecord[] = SKILLS.filter((skill) => skill.role !== 'companion');
const COMPANION_SKILLS: readonly SkillRecord[] = SKILLS.filter((skill) => skill.role === 'companion');

interface SkillsGridProps {
  onOpenDocs: () => void;
}

export function SkillsGrid({ onOpenDocs }: SkillsGridProps) {
  const [selectedSkill, setSelectedSkill] = useState<SkillRecord | null>(null);
  const [showRawMarkdown, setShowRawMarkdown] = useState(false);
  const [copiedTrigger, setCopiedTrigger] = useState<string | null>(null);

  useEffect(() => {
    if (!selectedSkill) {
      return;
    }

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setSelectedSkill(null);
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [selectedSkill]);

  const handleCopyTrigger = async (command: string) => {
    try {
      await navigator.clipboard.writeText(command);
      setCopiedTrigger(command);
      window.setTimeout(() => setCopiedTrigger(null), 1600);
    } catch {
      setCopiedTrigger(null);
    }
  };

  const selectedCopy = selectedSkill ? SKILL_OVERVIEW_COPY[selectedSkill.name] : undefined;

  return (
    <section id="skills" className="border-b border-[#E5E7EB] bg-[#FFFFFF] py-12 sm:py-16">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <Reveal variant="masked-heading">
              <h2 className="text-2xl font-bold tracking-tight text-[#181C20] sm:text-3xl">
                8 canonical skills
              </h2>
            </Reveal>
            <Reveal delayMs={60}>
              <p className="mt-1 text-sm text-[#5A626A]">
                Click any card to read how the stage works and how to invoke it.
              </p>
            </Reveal>
          </div>
          <Reveal delayMs={80}>
            <a
              href="#/docs/skills"
              onClick={(event) => {
                event.preventDefault();
                onOpenDocs();
              }}
              className="inline-flex min-h-[44px] items-center gap-1.5 self-start font-mono text-xs font-medium text-[#2A8C6A] hover:text-[#227457] sm:self-auto"
            >
              <span>Read pipeline guide</span>
              <ArrowRight className="h-3.5 w-3.5" strokeWidth={1.5} />
            </a>
          </Reveal>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 sm:gap-4 lg:grid-cols-4">
          {CORE_SKILLS.map((skill, idx) => {
            const copy = SKILL_OVERVIEW_COPY[skill.name];
            const inlineMeta =
              copy?.modeLabel ??
              (skill.context === 'fork'
                ? 'context: fork'
                : skill.disableModelInvocation
                  ? 'manual only'
                  : 'canonical');

            const summary = copy?.oneLine ?? skill.description;

            return (
              <Reveal key={skill.name} delayMs={(idx % 4) * 65} className="flex">
                <button
                  type="button"
                  onClick={() => {
                    setSelectedSkill(skill);
                    setShowRawMarkdown(false);
                    setCopiedTrigger(null);
                  }}
                  className="surface-card tactile-btn group flex w-full flex-col justify-between rounded-xl border border-[#E5E7EB] bg-[#FFFFFF] p-4 text-left hover:border-[#2A8C6A] sm:p-5"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2 font-mono text-xs">
                      <span className="font-bold text-[#2A8C6A]">{skill.stage}</span>
                      <span
                        className={`text-[11px] ${
                          skill.context === 'fork' || skill.disableModelInvocation
                            ? 'font-medium text-[#E86A4A]'
                            : 'text-[#5A626A]'
                        }`}
                      >
                        {inlineMeta}
                      </span>
                    </div>

                    <h3 className="mt-2.5 font-mono text-base font-semibold text-[#181C20] group-hover:text-[#2A8C6A]">
                      {skill.name}
                    </h3>

                    <p className="mt-2 text-xs leading-relaxed text-[#5A626A]">{summary}</p>
                  </div>

                  <div className="mt-4 border-t border-[#E5E7EB] pt-3">
                    <div className="flex items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-1.5 font-mono text-xs font-medium text-[#181C20] group-hover:text-[#2A8C6A]">
                        <FileCode2 className="h-3.5 w-3.5" strokeWidth={1.5} />
                        <span>Overview</span>
                      </span>
                      <span
                        className="flex items-center gap-1.5 text-[#5A626A]"
                        aria-label="Supported in Claude, Codex, Cursor, and Antigravity"
                      >
                        <ClaudeLogo className="h-3.5 w-3.5" />
                        <CodexLogo className="h-3.5 w-3.5 text-[#181C20]" />
                        <CursorLogo className="h-3.5 w-3.5 text-[#181C20]" />
                        <AntigravityLogo className="h-3.5 w-3.5 text-[#181C20]" />
                      </span>
                    </div>
                  </div>
                </button>
              </Reveal>
            );
          })}
        </div>

        {/* Built-In Companion Skill Strip (Auto-Included by specflow init) */}
        {COMPANION_SKILLS.map((skill) => {
          const copy = SKILL_OVERVIEW_COPY[skill.name];
          const summary = copy?.oneLine ?? skill.description;

          return (
            <Reveal key={skill.name} delayMs={120}>
              <button
                type="button"
                onClick={() => {
                  setSelectedSkill(skill);
                  setShowRawMarkdown(false);
                  setCopiedTrigger(null);
                }}
                className="surface-card tactile-btn group mt-4 flex w-full flex-col gap-3 rounded-xl border border-[#E5E7EB] bg-[#F6F7F8] p-4 text-left hover:border-[#2A8C6A] sm:flex-row sm:items-center sm:justify-between sm:p-5"
              >
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-x-2 gap-y-1 font-mono text-xs">
                    <span className="font-bold text-[#2A8C6A]">{skill.stage}</span>
                    <span className="font-semibold text-[#181C20] group-hover:text-[#2A8C6A]">
                      {skill.name}
                    </span>
                    <span className="text-[#5A626A]">·</span>
                    <span className="text-[11px] font-medium text-[#2A8C6A]">
                      Built-in Companion · {copy?.modeLabel ?? 'auto-included'}
                    </span>
                  </div>
                  <p className="mt-1.5 text-xs leading-relaxed text-[#5A626A]">{summary}</p>
                </div>

                <div className="flex shrink-0 items-center justify-between gap-4 border-t border-[#E5E7EB] pt-3 sm:border-t-0 sm:pt-0">
                  <span className="inline-flex items-center gap-1.5 font-mono text-xs font-medium text-[#181C20] group-hover:text-[#2A8C6A]">
                    <FileCode2 className="h-3.5 w-3.5" strokeWidth={1.5} />
                    <span>Overview</span>
                  </span>
                  <span
                    className="flex items-center gap-1.5 text-[#5A626A]"
                    aria-label="Supported in Claude, Codex, Cursor, and Antigravity"
                  >
                    <ClaudeLogo className="h-3.5 w-3.5" />
                    <CodexLogo className="h-3.5 w-3.5 text-[#181C20]" />
                    <CursorLogo className="h-3.5 w-3.5 text-[#181C20]" />
                    <AntigravityLogo className="h-3.5 w-3.5 text-[#181C20]" />
                  </span>
                </div>
              </button>
            </Reveal>
          );
        })}
      </div>

      {/* Human-Readable Skill Overview Modal (Default) with Optional Raw SKILL.md Toggle */}
      {selectedSkill && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="skill-modal-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#181C20]/60 p-4"
          onClick={(event) => {
            if (event.target === event.currentTarget) {
              setSelectedSkill(null);
            }
          }}
        >
          <div className="step-fade-in flex max-h-[88vh] w-full max-w-2xl flex-col overflow-hidden rounded-xl border border-[#E5E7EB] bg-[#FFFFFF]">
            <div className="flex items-start justify-between gap-4 border-b border-[#E5E7EB] bg-[#F6F7F8] px-5 py-4">
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2 font-mono text-xs text-[#5A626A]">
                  <span className="font-bold text-[#2A8C6A]">
                    {selectedSkill.role === 'companion'
                      ? 'Built-in Companion'
                      : `Stage ${selectedSkill.stage}`}
                  </span>
                  <span>·</span>
                  <span>{selectedSkill.title}</span>
                  {selectedSkill.context === 'fork' && (
                    <>
                      <span>·</span>
                      <span className="font-medium text-[#E86A4A]">context: fork</span>
                    </>
                  )}
                  {selectedSkill.disableModelInvocation && (
                    <>
                      <span>·</span>
                      <span className="font-medium text-[#E86A4A]">manual only</span>
                    </>
                  )}
                </div>
                <h3
                  id="skill-modal-title"
                  className="mt-1 break-words font-mono text-lg font-bold text-[#181C20]"
                >
                  {selectedSkill.name}
                </h3>
              </div>

              <button
                type="button"
                onClick={() => setSelectedSkill(null)}
                aria-label="Close skill overview"
                className="tactile-btn inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-[#E5E7EB] bg-[#FFFFFF] text-[#181C20] hover:border-[#181C20]"
              >
                <X className="h-4 w-4" strokeWidth={1.5} />
              </button>
            </div>

            <div className="min-h-0 flex-1 overflow-y-auto p-5 sm:p-6">
              {showRawMarkdown ? (
                <pre className="whitespace-pre-wrap break-words rounded-lg border border-[#E5E7EB] bg-[#F6F7F8] p-4 font-mono text-xs leading-relaxed text-[#181C20]">
                  {selectedSkill.rawContent}
                </pre>
              ) : (
                <div className="space-y-5">
                  <p className="text-sm leading-relaxed text-[#181C20]">
                    {selectedCopy?.explanation ?? selectedSkill.description}
                  </p>

                  <div className="divide-y divide-[#E5E7EB] rounded-xl border border-[#E5E7EB] bg-[#F6F7F8]">
                    <div className="grid grid-cols-1 gap-1 p-3.5 sm:grid-cols-12 sm:gap-4">
                      <span className="font-mono text-xs font-semibold text-[#5A626A] sm:col-span-3">
                        Input
                      </span>
                      <span className="min-w-0 break-words font-mono text-xs text-[#181C20] sm:col-span-9">
                        {selectedSkill.primaryInput}
                      </span>
                    </div>

                    <div className="grid grid-cols-1 gap-1 p-3.5 sm:grid-cols-12 sm:gap-4">
                      <span className="font-mono text-xs font-semibold text-[#5A626A] sm:col-span-3">
                        Locked Output
                      </span>
                      <span className="min-w-0 break-words font-mono text-xs font-medium text-[#2A8C6A] sm:col-span-9">
                        {selectedSkill.outputArtifact}
                      </span>
                    </div>

                    <div className="grid grid-cols-1 gap-1 p-3.5 sm:grid-cols-12 sm:gap-4">
                      <span className="font-mono text-xs font-semibold text-[#5A626A] sm:col-span-3">
                        Key Hard Gate
                      </span>
                      <span className="min-w-0 text-xs leading-relaxed text-[#181C20] sm:col-span-9">
                        {selectedCopy?.hardGate ?? 'Must pass verification before GATE: PASS.'}
                      </span>
                    </div>

                    <div className="grid grid-cols-1 gap-2.5 p-3.5 sm:grid-cols-12 sm:items-center sm:gap-4">
                      <span className="font-mono text-xs font-semibold text-[#5A626A] sm:col-span-3">
                        How to Invoke
                      </span>
                      <div className="flex flex-wrap gap-2 sm:col-span-9">
                        {(
                          [
                            { id: 'claude', cmd: selectedSkill.triggers.claude },
                            { id: 'codex', cmd: selectedSkill.triggers.codex },
                            { id: 'universal', cmd: selectedSkill.triggers.universal },
                          ] as const
                        ).map((entry) => {
                          const isCopied = copiedTrigger === entry.cmd;
                          return (
                            <button
                              key={entry.id}
                              type="button"
                              onClick={() => handleCopyTrigger(entry.cmd)}
                              className="tactile-btn inline-flex min-h-[40px] items-center gap-1.5 whitespace-nowrap rounded-lg border border-[#E5E7EB] bg-[#FFFFFF] px-3 font-mono text-xs text-[#181C20] hover:border-[#2A8C6A]"
                            >
                              {entry.id === 'claude' && <ClaudeLogo className="h-3.5 w-3.5" />}
                              {entry.id === 'codex' && (
                                <CodexLogo className="h-3.5 w-3.5 text-[#181C20]" />
                              )}
                              {entry.id === 'universal' && (
                                <CursorLogo className="h-3.5 w-3.5 text-[#181C20]" />
                              )}
                              <span className="font-semibold">{entry.cmd}</span>
                              {isCopied ? (
                                <Check className="h-3.5 w-3.5 text-[#2A8C6A]" strokeWidth={1.5} />
                              ) : (
                                <Copy className="h-3.5 w-3.5 text-[#5A626A]" strokeWidth={1.5} />
                              )}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#E5E7EB] bg-[#F6F7F8] px-5 py-3">
              <button
                type="button"
                onClick={() => setShowRawMarkdown((prev) => !prev)}
                className="inline-flex min-h-[36px] items-center gap-1.5 font-mono text-xs font-medium text-[#5A626A] transition-colors hover:text-[#181C20]"
              >
                <FileCode2 className="h-3.5 w-3.5" strokeWidth={1.5} />
                <span>{showRawMarkdown ? 'Back to overview' : 'View raw SKILL.md'}</span>
              </button>

              <span className="font-mono text-xs text-[#5A626A]">
                npx @alfifauzan/specflow add {selectedSkill.name}
              </span>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
