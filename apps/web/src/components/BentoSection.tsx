import { useState } from 'react';
import {
  Check,
  CheckCircle2,
  Copy,
  FileCode2,
  GitMerge,
  Lock,
  ShieldAlert,
  Sliders,
  Terminal,
} from 'lucide-react';
import {
  ARTIFACT_MARQUEE,
  DOCTOR_COMMAND,
  GUARDRAIL_SWITCHES,
  type GuardrailSwitch,
} from '../data/landing';
import {
  AntigravityLogo,
  ClaudeLogo,
  CloudflareLogo,
  CodexLogo,
  CursorLogo,
  GitHubLogo,
  NpmLogo,
} from './BrandLogos';
import { Reveal } from './Reveal';

const ARCHITECTURE_ROWS = [
  {
    id: 'merge',
    title: 'Safe config updates',
    description: 'Adds SpecFlow rules to AGENTS.md and CLAUDE.md without deleting your custom notes.',
    icon: GitMerge,
  },
  {
    id: 'json-safety',
    title: 'Never breaks JSON configs',
    description: 'If settings.json has invalid syntax, leaves it untouched and writes a safe preview file.',
    icon: ShieldAlert,
  },
  {
    id: 'path-shield',
    title: 'Safe file path checks',
    description: 'Only accepts official skill and stack preset names—blocks unsafe path characters.',
    icon: Lock,
  },
  {
    id: 'doctor-audits',
    title: '8 automatic health checks',
    description: 'Checks configs, safety settings, and incomplete notes in docs/specflow/ before you ship.',
    icon: CheckCircle2,
  },
] as const;

function BrandMarqueeItems() {
  return (
    <div className="flex shrink-0 items-center gap-3 pr-3">
      <div className="flex h-11 items-center gap-2.5 rounded-lg border border-[#E5E7EB] bg-[#FFFFFF] px-4 text-sm font-medium text-[#181C20]">
        <ClaudeLogo className="h-4 w-4 shrink-0" />
        <span className="whitespace-nowrap">Claude Code</span>
      </div>
      <div className="flex h-11 items-center gap-2.5 rounded-lg border border-[#E5E7EB] bg-[#FFFFFF] px-4 text-sm font-medium text-[#181C20]">
        <CodexLogo className="h-4 w-4 shrink-0 text-[#181C20]" />
        <span className="whitespace-nowrap">OpenAI Codex CLI</span>
      </div>
      <div className="flex h-11 items-center gap-2.5 rounded-lg border border-[#E5E7EB] bg-[#FFFFFF] px-4 text-sm font-medium text-[#181C20]">
        <CursorLogo className="h-4 w-4 shrink-0 text-[#181C20]" />
        <span className="whitespace-nowrap">Cursor</span>
      </div>
      <div className="flex h-11 items-center gap-2.5 rounded-lg border border-[#E5E7EB] bg-[#FFFFFF] px-4 text-sm font-medium text-[#181C20]">
        <AntigravityLogo className="h-4 w-4 shrink-0 text-[#181C20]" />
        <span className="whitespace-nowrap">Antigravity</span>
      </div>
      <div className="flex h-11 items-center gap-2.5 rounded-lg border border-[#E5E7EB] bg-[#FFFFFF] px-4 text-sm font-medium text-[#181C20]">
        <GitHubLogo className="h-4 w-4 shrink-0 text-[#181C20]" />
        <span className="whitespace-nowrap">GitHub Actions</span>
      </div>
      <div className="flex h-11 items-center gap-2.5 rounded-lg border border-[#E5E7EB] bg-[#FFFFFF] px-4 text-sm font-medium text-[#181C20]">
        <NpmLogo className="h-4 w-5 shrink-0" />
        <span className="whitespace-nowrap">@alfifauzan/specflow</span>
      </div>
      <div className="flex h-11 items-center gap-2.5 rounded-lg border border-[#E5E7EB] bg-[#FFFFFF] px-4 text-sm font-medium text-[#181C20]">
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
  const [copiedDoctor, setCopiedDoctor] = useState(false);

  const toggleGate = (id: GuardrailSwitch['id']) => {
    setGates((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const allGuardsActive = gates.secretDeny && gates.forkedAudit && gates.manualRelease;

  const handleCopyDoctor = async () => {
    try {
      await navigator.clipboard.writeText(DOCTOR_COMMAND);
      setCopiedDoctor(true);
      window.setTimeout(() => setCopiedDoctor(false), 1800);
    } catch {
      setCopiedDoctor(false);
    }
  };

  return (
    <section id="guardrails" className="border-b border-[#E5E7EB] bg-[#FFFFFF] py-12 sm:py-16">
      {/* Hover-Pausable Two-Row Marquee */}
      <div className="marquee-container mb-12 overflow-hidden border-y border-[#E5E7EB] bg-[#F6F7F8] py-4">
        <div className="marquee-track-left">
          <BrandMarqueeItems />
          <BrandMarqueeItems />
        </div>
        <div className="marquee-track-right mt-2.5">
          {[0, 1].map((dupIdx) => (
            <div key={dupIdx} className="flex shrink-0 items-center gap-3 pr-3">
              {ARTIFACT_MARQUEE.map((label) => (
                <div
                  key={`${dupIdx}-${label}`}
                  className="flex h-10 items-center gap-2 rounded-lg border border-[#E5E7EB] bg-[#FFFFFF] px-3.5 font-mono text-xs text-[#5A626A]"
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
        <Reveal variant="masked-heading" className="mb-6">
          <h2 className="text-2xl font-bold tracking-tight text-[#181C20] sm:text-3xl">
            Safe by default, built for real projects.
          </h2>
        </Reveal>

        <div className="grid grid-cols-1 gap-4 sm:gap-6 lg:grid-cols-2">
          {/* Left Card: Human-in-the-Loop Approval Gate */}
          <Reveal delayMs={0} className="flex">
            <div className="surface-card flex w-full min-w-0 flex-col justify-between rounded-xl border border-[#E5E7EB] bg-[#FFFFFF] p-4 hover:border-[#181C20] sm:p-6">
              <div>
                <div className="flex items-center justify-between gap-3 border-b border-[#E5E7EB] pb-4">
                  <div className="flex items-center gap-2 text-sm font-semibold text-[#181C20]">
                    <Sliders className="h-4 w-4 text-[#E86A4A]" strokeWidth={1.5} />
                    <span>Built-In Safety Guardrails</span>
                  </div>
                  <span
                    key={allGuardsActive ? 'ready' : 'blocked'}
                    className={`cmd-swap font-mono text-xs font-semibold ${
                      allGuardsActive ? 'text-[#2A8C6A]' : 'text-[#E86A4A]'
                    }`}
                  >
                    {allGuardsActive ? 'READY' : 'BLOCKED'}
                  </span>
                </div>

                <div className="mt-4 divide-y divide-[#E5E7EB]">
                  {GUARDRAIL_SWITCHES.map((item) => {
                    const enabled = gates[item.id];
                    return (
                      <div
                        key={item.id}
                        className="flex items-center justify-between gap-4 py-4 first:pt-1 last:pb-1"
                      >
                        <div className="min-w-0 flex-1">
                          <div className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
                            <span className="text-sm font-semibold text-[#181C20]">{item.label}</span>
                            <code className="font-mono text-[11px] text-[#5A626A]">
                              {item.configTarget}
                            </code>
                          </div>
                          <p className="mt-1 text-xs leading-relaxed text-[#5A626A]">{item.rule}</p>
                        </div>

                        <button
                          type="button"
                          role="switch"
                          aria-checked={enabled}
                          aria-label={`Toggle ${item.label}`}
                          onClick={() => toggleGate(item.id)}
                          className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer items-center rounded-full border-2 border-transparent transition-colors duration-200 ${
                            enabled ? 'bg-[#2A8C6A]' : 'bg-[#D1D5DB]'
                          }`}
                        >
                          <span
                            aria-hidden="true"
                            className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-[#FFFFFF] shadow-sm transition-transform duration-200 ${
                              enabled ? 'translate-x-5' : 'translate-x-0'
                            }`}
                          />
                        </button>
                      </div>
                    );
                  })}
                </div>
              </div>

              <div className="mt-5 flex flex-col gap-3 rounded-lg border border-[#E5E7EB] bg-[#F6F7F8] px-4 py-3.5 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex items-center gap-2.5">
                  <span
                    className="inline-block h-2 w-2 shrink-0 rounded-sm"
                    style={{ backgroundColor: allGuardsActive ? '#2A8C6A' : '#E86A4A' }}
                    aria-hidden="true"
                  />
                  <p className="text-xs font-medium text-[#181C20]">
                    {allGuardsActive
                      ? 'READY — All 3 safety guardrails are active.'
                      : 'BLOCKED — Turn all safety guardrails back on before shipping.'}
                  </p>
                </div>
                {!allGuardsActive && (
                  <button
                    type="button"
                    onClick={() =>
                      setGates({ secretDeny: true, forkedAudit: true, manualRelease: true })
                    }
                    className="tactile-btn inline-flex min-h-[40px] shrink-0 items-center justify-center whitespace-nowrap rounded-lg bg-[#2A8C6A] px-3.5 font-mono text-xs font-semibold text-[#FFFFFF] hover:bg-[#227457]"
                  >
                    Restore Defaults
                  </button>
                )}
              </div>
            </div>
          </Reveal>

          {/* Right Card: Architecture List + Dark Slate Command Bar */}
          <Reveal delayMs={80} className="flex">
            <div className="surface-card flex w-full min-w-0 flex-col justify-between rounded-xl border border-[#E5E7EB] bg-[#FFFFFF] p-4 hover:border-[#181C20] sm:p-6">
              <div>
                <div className="flex items-center justify-between gap-3 border-b border-[#E5E7EB] pb-4">
                  <div className="flex items-center gap-2 text-sm font-semibold text-[#181C20]">
                    <Terminal className="h-4 w-4 text-[#2A8C6A]" strokeWidth={1.5} />
                    <span>Works Safely With Any Repo</span>
                  </div>
                  <span className="font-mono text-xs text-[#5A626A]">Offline CLI</span>
                </div>

                <div className="mt-4 divide-y divide-[#E5E7EB]">
                  {ARCHITECTURE_ROWS.map((row) => {
                    const Icon = row.icon;
                    return (
                      <div
                        key={row.id}
                        className="flex items-start gap-3.5 py-3.5 first:pt-1 last:pb-1"
                      >
                        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-[#E5E7EB] bg-[#F6F7F8] text-[#181C20]">
                          <Icon className="h-4 w-4" strokeWidth={1.5} />
                        </div>
                        <div className="min-w-0 flex-1">
                          <p className="text-sm font-semibold text-[#181C20]">{row.title}</p>
                          <p className="mt-0.5 text-xs leading-relaxed text-[#5A626A]">
                            {row.description}
                          </p>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              <div className="mt-5 flex items-center justify-between gap-2 rounded-lg border border-[#181C20] bg-[#181C20] px-3 py-2 sm:px-3.5">
                <div className="flex min-w-0 flex-1 items-center gap-2 font-mono text-[11px] text-[#FFFFFF] sm:text-xs">
                  <Terminal className="h-3.5 w-3.5 shrink-0 text-[#2A8C6A] sm:h-4 sm:w-4" strokeWidth={1.5} />
                  <code className="min-w-0 overflow-x-auto whitespace-nowrap">{DOCTOR_COMMAND}</code>
                </div>
                <button
                  type="button"
                  onClick={handleCopyDoctor}
                  aria-label="Copy npx @alfifauzan/specflow doctor --strict"
                  className="tactile-btn inline-flex h-9 w-9 shrink-0 items-center justify-center gap-1.5 whitespace-nowrap rounded-md border border-[#2D333B] bg-[#14181C] font-mono text-xs font-medium text-[#FFFFFF] hover:border-[#2A8C6A] hover:bg-[#2A8C6A] sm:w-auto sm:px-3"
                >
                  {copiedDoctor ? (
                    <>
                      <Check className="h-3.5 w-3.5 text-[#2A8C6A] sm:text-[#FFFFFF]" strokeWidth={1.5} />
                      <span className="hidden sm:inline">Copied</span>
                    </>
                  ) : (
                    <>
                      <Copy className="h-3.5 w-3.5" strokeWidth={1.5} />
                      <span className="hidden sm:inline">Copy</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
