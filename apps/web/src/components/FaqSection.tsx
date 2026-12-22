import { useState } from 'react';
import { ChevronDown } from 'lucide-react';

export interface FaqItem {
  id: string;
  question: string;
  answer: string;
}

export const FAQ_ITEMS: readonly FaqItem[] = [
  {
    id: 'why-specflow',
    question: 'Why SpecFlow instead of direct prompting?',
    answer:
      'SpecFlow writes versioned Markdown specs into docs/specflow/ before coding begins so decisions survive session compaction and stay identical across Claude Code, Codex CLI, Cursor, and Antigravity.',
  },
  {
    id: 'existing-configs',
    question: 'Will init overwrite my existing CLAUDE.md or AGENTS.md?',
    answer:
      'Never. Updates are strictly scoped between <!-- specflow:start --> and <!-- specflow:end --> markers. Custom rules above or below stay untouched byte-for-byte.',
  },
  {
    id: 'malformed-json',
    question: 'What happens if .claude/settings.json has invalid JSON?',
    answer:
      'SpecFlow aborts safely without modifying your broken file and writes a clean .claude/settings.specflow-suggested.json preview for manual review.',
  },
  {
    id: 'offline-cli',
    question: 'Does the CLI make network calls or collect telemetry?',
    answer:
      'Zero runtime network calls and zero telemetry. All 8 canonical skills and nested references/ banks are bundled inside the npm package at build time.',
  },
  {
    id: 'overrides-and-doctor',
    question: 'How do .specflow/overrides/ and doctor --strict work?',
    answer:
      'Place optional .specflow/overrides/<skill>.md files to tune Purpose Gates per repo while keeping Hard Gates locked. Run npx @alfifauzan/specflow doctor --strict in CI to enforce all 8 hygiene checks.',
  },
  {
    id: 'license-contribute',
    question: 'Is SpecFlow MIT-licensed for commercial teams?',
    answer:
      'Yes. SpecFlow is MIT-licensed with zero backend server, no accounts, and no bundled proxy—every skill runs directly on your own coding agent subscription.',
  },
] as const;

export function FaqSection() {
  const [openId, setOpenId] = useState<string | null>(FAQ_ITEMS[0]?.id ?? null);

  return (
    <section id="faq" className="border-b border-[#E5E7EB] bg-[#FFFFFF] py-12 sm:py-16">
      <div className="mx-auto max-w-4xl px-4 sm:px-6">
        <h2 className="mb-6 text-2xl font-bold tracking-tight text-[#181C20] sm:text-3xl">
          Frequently asked questions
        </h2>

        <div className="divide-y divide-[#E5E7EB] rounded-xl border border-[#E5E7EB] bg-[#FFFFFF]">
          {FAQ_ITEMS.map((item) => {
            const isOpen = openId === item.id;
            return (
              <div key={item.id} className="px-4 sm:px-6">
                <button
                  type="button"
                  aria-expanded={isOpen}
                  aria-controls={`faq-panel-${item.id}`}
                  onClick={() => setOpenId(isOpen ? null : item.id)}
                  className="flex min-h-[56px] w-full items-center justify-between gap-4 py-4 text-left text-sm font-semibold text-[#181C20] transition-colors hover:text-[#2A8C6A] sm:py-5 sm:text-base"
                >
                  <span className="min-w-0 flex-1">{item.question}</span>
                  <ChevronDown
                    className={`h-4 w-4 shrink-0 transition-transform duration-200 ${
                      isOpen ? 'rotate-180 text-[#2A8C6A]' : 'text-[#5A626A]'
                    }`}
                    strokeWidth={1.5}
                  />
                </button>

                <div
                  id={`faq-panel-${item.id}`}
                  role="region"
                  aria-hidden={!isOpen}
                  className={`grid transition-[grid-template-rows] duration-200 ease-out ${
                    isOpen ? 'grid-rows-[1fr]' : 'grid-rows-[0fr]'
                  }`}
                >
                  <div className="overflow-hidden">
                    <p className="pb-5 pr-4 text-sm leading-relaxed text-[#5A626A] sm:pr-8">
                      {item.answer}
                    </p>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
