import { useState } from 'react';
import { Check, Copy, FileCode2, Sliders, Terminal } from 'lucide-react';
import {
  ClaudeLogo,
  CloudflareLogo,
  CodexLogo,
  CursorLogo,
  GitHubLogo,
  NpmLogo,
} from './BrandLogos';

interface GuardrailSwitch {
  id: 'secretDeny' | 'forkedAudit' | 'manualRelease';
  label: string;
  configTarget: string;
  rule: string;
}

const GUARDRAIL_SWITCHES: readonly GuardrailSwitch[] = [
  {
    id: 'secretDeny',
    label: 'Secret Read Deny Rules',
    configTarget: '.claude/settings.json',
    rule: 'Blocks Read(.env), Read(.env.*), Read(**/*.pem), Read(**/*.key)',
  },
  {
    id: 'forkedAudit',
    label: 'Isolated Security Context',
    configTarget: 'security-audit/SKILL.md',
    rule: 'Declares context: fork for independent audit findings',
  },
  {
    id: 'manualRelease',
    label: 'Human Release Lock',
    configTarget: 'ship-release/SKILL.md',
    rule: 'Enforces disable-model-invocation: true & forbids auto-push',
  },
] as const;

const ARTIFACT_MARQUEE = [
  '01-discovery.md',
  '02-prd.md',
  '03-architecture.md',
  '04-tasks.md',
  '05-db-schema.md',
  '06-ui-system.md',
  '07-security-report.md',
  '08-qa-checklist.md',
  'Zero Runtime Network CLI',
  'Non-Destructive Sentinel Merge',
] as const;

const DOCTOR_CMD = 'npx specflow doctor --strict';

function BrandMarqueeItems() {
  return (
    <div className="flex shrink-0 items-center gap-3 pr-3">
      <div className="flex h-11 items-center gap-2.5 rounded-lg border border-[#E3DFD6] bg-[#FFFFFF] px-4 text-sm font-medium text-[#1E242B]">
        <ClaudeLogo className="h-4 w-4 shrink-0" />
        <span className="whitespace-nowrap">Claude Code</span>
      </div>
      <div className="flex h-11 items-center gap-2.5 rounded-lg border border-[#E3DFD6] bg-[#FFFFFF] px-4 text-sm font-medium text-[#1E242B]">
        <CodexLogo className="h-4 w-4 shrink-0 text-[#1E242B]" />
        <span className="whitespace-nowrap">OpenAI Codex CLI</span>
      </div>
      <div className="flex h-11 items-center gap-2.5 rounded-lg border border-[#E3DFD6] bg-[#FFFFFF] px-4 text-sm font-medium text-[#1E242B]">
        <CursorLogo className="h-4 w-4 shrink-0 text-[#1E242B]" />
        <span className="whitespace-nowrap">Cursor &amp; AGENTS.md</span>
      </div>
      <div className="flex h-11 items-center gap-2.5 rounded-lg border border-[#E3DFD6] bg-[#FFFFFF] px-4 text-sm font-medium text-[#1E242B]">
        <GitHubLogo className="h-4 w-4 shrink-0 text-[#1E242B]" />
        <span className="whitespace-nowrap">GitHub Actions CI</span>
      </div>
      <div className="flex h-11 items-center gap-2.5 rounded-lg border border-[#E3DFD6] bg-[#FFFFFF] px-4 text-sm font-medium text-[#1E242B]">
        <NpmLogo className="h-4 w-5 shrink-0" />
        <span className="whitespace-nowrap">npm specflow</span>
      </div>
      <div className="flex h-11 items-center gap-2.5 rounded-lg border border-[#E3DFD6] bg-[#FFFFFF] px-4 text-sm font-medium text-[#1E242B]">
        <CloudflareLogo className="h-4 w-5 shrink-0" />
        <span className="whitespace-nowrap">Cloudflare Pages</span>
      </div>
    </div>
  );
}

export function BentoSection() {
  const [gates, setGates] = useState<Record<GuardrailSwitch['id'], boolean>>({
    secretDeny: true,
    forkedAudit: true,
    manualRelease: true,
  });
  const [humanApproved, setHumanApproved] = useState(false);
  const [copiedDoctor, setCopiedDoctor] = useState(false);

  const toggleGate = (id: GuardrailSwitch['id']) => {
    setGates((prev) => ({ ...prev, [id]: !prev[id] }));
    setHumanApproved(false);
  };

  const allGuardsActive = gates.secretDeny && gates.forkedAudit && gates.manualRelease;

  const handleCopyDoctor = async () => {
    try {
      await navigator.clipboard.writeText(DOCTOR_CMD);
      setCopiedDoctor(true);
      window.setTimeout(() => setCopiedDoctor(false), 1800);
    } catch {
      setCopiedDoctor(false);
    }
  };

  return (
    <section id="guardrails" className="border-b border-[#E3DFD6] bg-[#FAF8F4] py-14 sm:py-20">
      {/* Hover-Pausable Two-Row Marquee */}
      <div className="marquee-container mb-14 overflow-hidden border-y border-[#E3DFD6] bg-[#EFECE4] py-5">
        <div className="marquee-track-left">
          <BrandMarqueeItems />
          <BrandMarqueeItems />
        </div>
        <div className="marquee-track-right mt-3">
          {[0, 1].map((dupIdx) => (
            <div key={dupIdx} className="flex shrink-0 items-center gap-3 pr-3">
              {ARTIFACT_MARQUEE.map((label) => (
                <div
                  key={`${dupIdx}-${label}`}
                  className="flex h-10 items-center gap-2 rounded-lg border border-[#E3DFD6] bg-[#FFFFFF] px-3.5 font-mono text-xs text-[#5C646D]"
                >
                  <FileCode2 className="h-3.5 w-3.5 shrink-0 text-[#2A8C6A]" strokeWidth={1.5} />
                  <span className="whitespace-nowrap">{label}</span>
                </div>
              ))}
            </div>
          ))}
        </div>
      </div>

      {/* Bento Grid */}
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="mb-8">
          <p className="font-mono text-xs uppercase tracking-[0.14em] text-[#2A8C6A]">
            SAFETY &amp; ARCHITECTURE
          </p>
          <h2 className="mt-1.5 text-2xl font-bold tracking-tight text-[#1E242B] sm:text-3xl">
            Built for safe defaults and zero config drift
          </h2>
        </div>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          {/* Card 1: Interactive Human-in-the-Loop Approval Gate */}
          <div className="flex flex-col justify-between rounded-xl border border-[#E3DFD6] bg-[#FFFFFF] p-6">
            <div>
              <div className="flex items-center justify-between gap-3 border-b border-[#E3DFD6] pb-4">
                <div className="flex items-center gap-2 font-mono text-xs font-semibold uppercase tracking-wider text-[#1E242B]">
                  <Sliders className="h-4 w-4 text-[#E86A4A]" strokeWidth={1.5} />
                  <span>Human-in-the-Loop Approval Gate</span>
                </div>
                <span
                  className={`font-mono text-xs font-semibold ${
                    allGuardsActive ? 'text-[#2A8C6A]' : 'text-[#E86A4A]'
                  }`}
                >
                  {allGuardsActive ? '3 / 3 ARMED' : 'GUARD MISSING'}
                </span>
              </div>

              <p className="mt-4 text-sm leading-relaxed text-[#5C646D]">
                Toggle SpecFlow&apos;s opt-in guardrails to see how{' '}
                <code className="font-mono text-xs text-[#1E242B]">/ship-release</code> protects
                your workspace before any changelog or tag is drafted.
              </p>

              <div className="mt-5 space-y-2.5">
                {GUARDRAIL_SWITCHES.map((item) => {
                  const enabled = gates[item.id];
                  return (
                    <button
                      key={item.id}
                      type="button"
                      aria-pressed={enabled}
                      onClick={() => toggleGate(item.id)}
                      className={`tactile-btn flex w-full items-start justify-between gap-3 rounded-lg border p-3.5 text-left ${
                        enabled
                          ? 'border-[#2A8C6A] bg-[#FAF8F4]'
                          : 'border-[#E3DFD6] bg-[#FFFFFF] hover:border-[#1E242B]'
                      }`}
                    >
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
                          <span className="text-sm font-semibold text-[#1E242B]">{item.label}</span>
                          <span className="font-mono text-[11px] text-[#5C646D]">
                            {item.configTarget}
                          </span>
                        </div>
                        <p className="mt-1 text-xs text-[#5C646D]">{item.rule}</p>
                      </div>
                      <span
                        className={`shrink-0 rounded border px-2 py-1 font-mono text-[11px] font-semibold ${
                          enabled
                            ? 'border-[#2A8C6A] bg-[#2A8C6A] text-[#FFFFFF]'
                            : 'border-[#E3DFD6] bg-[#EFECE4] text-[#5C646D]'
                        }`}
                      >
                        {enabled ? 'ON' : 'OFF'}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="mt-5 rounded-lg border border-[#E3DFD6] bg-[#FAF8F4] p-4">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div className="min-w-0">
                  <p className="font-mono text-[11px] uppercase tracking-wider text-[#5C646D]">
                    Release Gate Verdict
                  </p>
                  <p className="mt-0.5 text-sm font-semibold text-[#1E242B]">
                    {!allGuardsActive
                      ? 'BLOCKED — Enable all 3 guardrails to unlock release prep'
                      : humanApproved
                        ? 'APPROVED — Ready to draft CHANGELOG.md (manual push only)'
                        : 'WAITING — Awaiting explicit human maintainer sign-off'}
                  </p>
                </div>
                <button
                  type="button"
                  disabled={!allGuardsActive}
                  onClick={() => setHumanApproved((prev) => !prev)}
                  className={`tactile-btn inline-flex h-10 shrink-0 items-center justify-center whitespace-nowrap rounded-lg border px-4 font-mono text-xs font-semibold ${
                    !allGuardsActive
                      ? 'cursor-not-allowed border-[#E3DFD6] bg-[#EFECE4] text-[#5C646D]'
                      : humanApproved
                        ? 'border-[#2A8C6A] bg-[#2A8C6A] text-[#FFFFFF] hover:bg-[#227457]'
                        : 'border-[#1E242B] bg-[#1E242B] text-[#FAF8F4] hover:border-[#2A8C6A] hover:bg-[#2A8C6A]'
                  }`}
                >
                  {humanApproved ? 'Revoke Sign-Off' : 'Approve Gate'}
                </button>
              </div>
            </div>
          </div>

          {/* Card 2: Single Source of Truth + Doctor Verification */}
          <div className="flex flex-col justify-between rounded-xl border border-[#E3DFD6] bg-[#FFFFFF] p-6">
            <div>
              <div className="flex items-center justify-between gap-3 border-b border-[#E3DFD6] pb-4">
                <div className="flex items-center gap-2 font-mono text-xs font-semibold uppercase tracking-wider text-[#1E242B]">
                  <Terminal className="h-4 w-4 text-[#2A8C6A]" strokeWidth={1.5} />
                  <span>Zero-Drift Single Source of Truth</span>
                </div>
                <span className="font-mono text-xs text-[#5C646D]">OFFLINE CLI</span>
              </div>

              <p className="mt-4 text-sm leading-relaxed text-[#5C646D]">
                Edit a skill once in{' '}
                <code className="font-mono text-xs text-[#1E242B]">catalog/skills/</code>. The
                zero-dependency sync script validates line caps, negative triggers, and frontmatter
                before bundling the CLI and regenerating this site&apos;s skill explorer.
              </p>

              <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div className="rounded-lg border border-[#E3DFD6] bg-[#FAF8F4] p-3.5">
                  <p className="font-mono text-[11px] font-semibold uppercase text-[#2A8C6A]">
                    Non-Destructive Merge
                  </p>
                  <p className="mt-1.5 text-xs leading-relaxed text-[#5C646D]">
                    Preserves custom rules in <code className="font-mono text-[#1E242B]">AGENTS.md</code>{' '}
                    and <code className="font-mono text-[#1E242B]">CLAUDE.md</code> via HTML sentinel
                    markers.
                  </p>
                </div>

                <div className="rounded-lg border border-[#E3DFD6] bg-[#FAF8F4] p-3.5">
                  <p className="font-mono text-[11px] font-semibold uppercase text-[#E86A4A]">
                    Malformed JSON Safety
                  </p>
                  <p className="mt-1.5 text-xs leading-relaxed text-[#5C646D]">
                    Never clobbers broken <code className="font-mono text-[#1E242B]">settings.json</code>;
                    writes a clean suggested preview instead.
                  </p>
                </div>

                <div className="rounded-lg border border-[#E3DFD6] bg-[#FAF8F4] p-3.5">
                  <p className="font-mono text-[11px] font-semibold uppercase text-[#2A8C6A]">
                    Path-Traversal Shield
                  </p>
                  <p className="mt-1.5 text-xs leading-relaxed text-[#5C646D]">
                    Whitelists <code className="font-mono text-[#1E242B]">specflow add</code> IDs
                    strictly against <code className="font-mono text-[#1E242B]">^[a-z0-9-]+$</code>.
                  </p>
                </div>

                <div className="rounded-lg border border-[#E3DFD6] bg-[#FAF8F4] p-3.5">
                  <p className="font-mono text-[11px] font-semibold uppercase text-[#1E242B]">
                    8 Automated Audits
                  </p>
                  <p className="mt-1.5 text-xs leading-relaxed text-[#5C646D]">
                    Run <code className="font-mono text-[#1E242B]">specflow doctor --strict</code> in CI to
                    enforce frontmatter, sandboxes, and zero placeholders.
                  </p>
                </div>
              </div>
            </div>

            {/* Clean Light Copy Strip for Doctor CLI */}
            <div className="mt-5 flex flex-col gap-3 rounded-lg border border-[#E3DFD6] bg-[#FAF8F4] p-4 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex min-w-0 items-center gap-2.5 font-mono text-xs text-[#1E242B]">
                <Terminal className="h-4 w-4 shrink-0 text-[#2A8C6A]" strokeWidth={1.5} />
                <code className="whitespace-pre-wrap break-words">{DOCTOR_CMD}</code>
              </div>
              <button
                type="button"
                onClick={handleCopyDoctor}
                className="tactile-btn inline-flex h-10 shrink-0 items-center justify-center gap-1.5 whitespace-nowrap rounded-lg border border-[#2A8C6A] bg-[#2A8C6A] px-3.5 font-mono text-xs font-medium text-[#FFFFFF] hover:border-[#227457] hover:bg-[#227457]"
              >
                {copiedDoctor ? (
                  <>
                    <Check className="h-3.5 w-3.5" strokeWidth={1.5} />
                    <span>Copied</span>
                  </>
                ) : (
                  <>
                    <Copy className="h-3.5 w-3.5" strokeWidth={1.5} />
                    <span>Copy Doctor</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
