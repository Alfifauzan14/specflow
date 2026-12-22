import { useEffect, useState } from 'react';
import { Check, Copy, FileCode2, X } from 'lucide-react';
import rawSkillsData from '../data/skills.json';
import type { SkillRecord } from '../types/skill';

const SKILLS: readonly SkillRecord[] = rawSkillsData as SkillRecord[];

export function SkillsGrid() {
  const [selectedSkill, setSelectedSkill] = useState<SkillRecord | null>(null);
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

  return (
    <section id="skills" className="border-b border-[#E3DFD6] bg-[#FAF8F4] py-14 sm:py-20">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="mb-8 flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="font-mono text-xs uppercase tracking-[0.14em] text-[#2A8C6A]">
              CANONICAL SKILL CATALOG
            </p>
            <h2 className="mt-1.5 text-2xl font-bold tracking-tight text-[#1E242B] sm:text-3xl">
              Inspect all 8 bundled SKILL.md definitions
            </h2>
          </div>
          <p className="font-mono text-xs text-[#5C646D]">
            Synced directly from <span className="text-[#1E242B]">catalog/skills/</span> · Click any
            card to inspect raw Markdown
          </p>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {SKILLS.map((skill) => {
            const specialFlag =
              skill.context === 'fork'
                ? 'CONTEXT: FORK'
                : skill.disableModelInvocation
                  ? 'MANUAL ONLY'
                  : null;

            return (
              <button
                key={skill.name}
                type="button"
                onClick={() => {
                  setSelectedSkill(skill);
                  setCopiedTrigger(null);
                }}
                className="tactile-btn group flex flex-col justify-between rounded-xl border border-[#E3DFD6] bg-[#FFFFFF] p-5 text-left hover:border-[#2A8C6A]"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 font-mono text-xs">
                    <span className="font-bold text-[#2A8C6A]">{skill.stage}</span>
                    {specialFlag ? (
                      <span className="border border-[#E86A4A] px-1.5 py-0.5 text-[10px] font-semibold tracking-wider text-[#E86A4A]">
                        {specialFlag}
                      </span>
                    ) : (
                      <span className="text-[11px] text-[#5C646D]">{skill.lineCount} lines</span>
                    )}
                  </div>

                  <h3 className="mt-3 font-mono text-base font-semibold text-[#1E242B] group-hover:text-[#2A8C6A]">
                    {skill.name}
                  </h3>

                  <p className="mt-2 line-clamp-3 text-xs leading-relaxed text-[#5C646D]">
                    {skill.description}
                  </p>
                </div>

                <div className="mt-5 border-t border-[#E3DFD6] pt-3">
                  <p className="truncate font-mono text-[11px] text-[#5C646D]">
                    {skill.outputArtifact}
                  </p>
                  <div className="mt-2 flex items-center justify-between font-mono text-xs font-medium text-[#1E242B]">
                    <span className="inline-flex items-center gap-1.5 group-hover:text-[#2A8C6A]">
                      <FileCode2 className="h-3.5 w-3.5" strokeWidth={1.5} />
                      <span>Inspect SKILL.md</span>
                    </span>
                    <span className="text-[#5C646D]">/ $ @</span>
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Flat SKILL.md Inspector Modal */}
      {selectedSkill && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="skill-modal-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#1E242B]/65 p-4"
          onClick={(event) => {
            if (event.target === event.currentTarget) {
              setSelectedSkill(null);
            }
          }}
        >
          <div className="flex max-h-[88vh] w-full max-w-3xl flex-col overflow-hidden rounded-xl border border-[#E3DFD6] bg-[#FFFFFF]">
            {/* Modal Header */}
            <div className="flex items-start justify-between gap-4 border-b border-[#E3DFD6] bg-[#FAF8F4] px-5 py-4">
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2 font-mono text-xs">
                  <span className="font-bold text-[#2A8C6A]">STAGE {selectedSkill.stage}</span>
                  <span className="text-[#E3DFD6]">|</span>
                  <span className="text-[#5C646D]">{selectedSkill.lineCount} lines (&lt; 500 cap)</span>
                  {selectedSkill.context === 'fork' && (
                    <>
                      <span className="text-[#E3DFD6]">|</span>
                      <span className="font-semibold text-[#E86A4A]">context: fork</span>
                    </>
                  )}
                  {selectedSkill.disableModelInvocation && (
                    <>
                      <span className="text-[#E3DFD6]">|</span>
                      <span className="font-semibold text-[#E86A4A]">
                        disable-model-invocation: true
                      </span>
                    </>
                  )}
                </div>
                <h3
                  id="skill-modal-title"
                  className="mt-1 font-mono text-lg font-bold text-[#1E242B]"
                >
                  catalog/skills/{selectedSkill.name}/SKILL.md
                </h3>
              </div>

              <button
                type="button"
                onClick={() => setSelectedSkill(null)}
                aria-label="Close skill inspector"
                className="tactile-btn inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-[#E3DFD6] bg-[#FFFFFF] text-[#1E242B] hover:border-[#1E242B]"
              >
                <X className="h-4 w-4" strokeWidth={1.5} />
              </button>
            </div>

            {/* Trigger Quick-Copy Strip */}
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#E3DFD6] bg-[#FFFFFF] px-5 py-3">
              <div className="flex flex-wrap items-center gap-2">
                {(
                  [
                    { label: 'Claude', cmd: selectedSkill.triggers.claude },
                    { label: 'Codex', cmd: selectedSkill.triggers.codex },
                    { label: 'Universal', cmd: selectedSkill.triggers.universal },
                  ] as const
                ).map((entry) => {
                  const isCopied = copiedTrigger === entry.cmd;
                  return (
                    <button
                      key={entry.label}
                      type="button"
                      onClick={() => handleCopyTrigger(entry.cmd)}
                      className="tactile-btn inline-flex h-9 items-center gap-1.5 whitespace-nowrap rounded-md border border-[#E3DFD6] bg-[#FAF8F4] px-2.5 font-mono text-xs text-[#1E242B] hover:border-[#2A8C6A]"
                    >
                      <span className="text-[#5C646D]">{entry.label}:</span>
                      <span className="font-semibold">{entry.cmd}</span>
                      {isCopied ? (
                        <Check className="h-3.5 w-3.5 text-[#2A8C6A]" strokeWidth={1.5} />
                      ) : (
                        <Copy className="h-3.5 w-3.5 text-[#5C646D]" strokeWidth={1.5} />
                      )}
                    </button>
                  );
                })}
              </div>

              <span className="font-mono text-xs text-[#5C646D]">
                OUT: <span className="text-[#1E242B]">{selectedSkill.outputArtifact}</span>
              </span>
            </div>

            {/* Raw SKILL.md Source Body */}
            <div className="min-h-0 flex-1 overflow-y-auto p-5">
              <pre className="whitespace-pre-wrap break-words rounded-lg border border-[#E3DFD6] bg-[#FAF8F4] p-4 font-mono text-xs leading-relaxed text-[#1E242B]">
                {selectedSkill.rawContent}
              </pre>
            </div>

            {/* Modal Footer */}
            <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#E3DFD6] bg-[#FAF8F4] px-5 py-3 font-mono text-xs text-[#5C646D]">
              <span>Install individually: npx specflow add {selectedSkill.name}</span>
              <span>Press Esc to close</span>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
