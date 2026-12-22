import { useState } from 'react';
import { ChevronDown } from 'lucide-react';

interface FaqItem {
  id: string;
  question: string;
  answer: string;
}

const FAQ_ITEMS: readonly FaqItem[] = [
  {
    id: 'why-specflow',
    question: 'Why use SpecFlow instead of prompting my coding agent directly?',
    answer:
      'Unstructured prompting jumps straight into code before actors, invariants, failure modes, and security boundaries are locked. SpecFlow writes persistent Markdown specs into docs/specflow/ so decisions survive context compaction and stay identical across Claude Code, Codex CLI, and Cursor.',
  },
  {
    id: 'existing-configs',
    question: 'Will npx specflow init overwrite my existing CLAUDE.md or AGENTS.md rules?',
    answer:
      'Never. SpecFlow uses deterministic <!-- specflow:start --> and <!-- specflow:end --> sentinel markers. Custom rules above or below those markers remain untouched byte-for-byte, and you can inspect every planned change first with npx specflow init --dry-run.',
  },
  {
    id: 'malformed-json',
    question: 'What happens if my .claude/settings.json has invalid JSON?',
    answer:
      'SpecFlow validates JSON strictly before merging. If parsing fails, it leaves your existing file untouched, reports the parse hint, and writes a clean .claude/settings.specflow-suggested.json preview for manual review.',
  },
  {
    id: 'offline-cli',
    question: 'Does the SpecFlow CLI make any network requests or collect telemetry?',
    answer:
      'Zero runtime network calls and zero telemetry. All 8 canonical skills and reference banks are bundled directly inside the npm package at build time via scripts/sync-catalog.mjs, so SpecFlow works in air-gapped environments.',
  },
  {
    id: 'fork-and-release',
    question: 'How do context: fork and disable-model-invocation: true protect my repository?',
    answer:
      'security-audit declares context: fork so security reviews execute in an isolated context rather than rationalizing earlier coding choices. ship-release declares disable-model-invocation: true so agents can never trigger releases, force-tags, or git pushes automatically.',
  },
  {
    id: 'license-contribute',
    question: 'Is SpecFlow free and open source for commercial teams?',
    answer:
      'Yes. SpecFlow is MIT-licensed with zero hosted backend, no user accounts, and no bundled paid proxy. Every skill runs strictly on your own coding agent subscription, and contributions are welcome via GitHub pull requests.',
  },
] as const;

export function FaqSection() {
  const [openId, setOpenId] = useState<string | null>(FAQ_ITEMS[0]?.id ?? null);

  return (
    <section id="faq" className="border-b border-[#E3DFD6] bg-[#FAF8F4] py-14 sm:py-20">
      <div className="mx-auto max-w-4xl px-4 sm:px-6">
        <div className="mb-8">
          <p className="font-mono text-xs uppercase tracking-[0.14em] text-[#2A8C6A]">
            FREQUENTLY ASKED QUESTIONS
          </p>
          <h2 className="mt-1.5 text-2xl font-bold tracking-tight text-[#1E242B] sm:text-3xl">
            Engineering details &amp; guarantees
          </h2>
        </div>

        <div className="divide-y divide-[#E3DFD6] border-y border-[#E3DFD6]">
          {FAQ_ITEMS.map((item) => {
            const isOpen = openId === item.id;
            return (
              <div key={item.id}>
                <button
                  type="button"
                  aria-expanded={isOpen}
                  aria-controls={`faq-panel-${item.id}`}
                  onClick={() => setOpenId(isOpen ? null : item.id)}
                  className="flex w-full items-center justify-between gap-4 py-5 text-left text-base font-semibold text-[#1E242B] transition-colors hover:text-[#2A8C6A]"
                >
                  <span>{item.question}</span>
                  <ChevronDown
                    className={`h-4 w-4 shrink-0 text-[#5C646D] transition-transform duration-150 ${
                      isOpen ? 'rotate-180 text-[#2A8C6A]' : ''
                    }`}
                    strokeWidth={1.5}
                  />
                </button>
                {isOpen && (
                  <div
                    id={`faq-panel-${item.id}`}
                    className="pb-5 pr-6 text-sm leading-relaxed text-[#5C646D]"
                  >
                    {item.answer}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
