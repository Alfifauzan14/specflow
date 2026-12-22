import { useState } from 'react';
import { Box, Check, Copy, Terminal } from 'lucide-react';
import {
  ClaudeLogo,
  CloudflareLogo,
  CodexLogo,
  CursorLogo,
  NpmLogo,
} from './BrandLogos';

const INIT_COMMAND = 'npx specflow init';

export function Hero() {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(INIT_COMMAND);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  };

  return (
    <section id="top" className="border-b border-[#E3DFD6] bg-[#FAF8F4]">
      <div className="mx-auto max-w-6xl px-4 pb-14 pt-12 sm:px-6 sm:pb-20 sm:pt-16">
        <div className="mx-auto flex max-w-3xl flex-col items-center text-center">
          <div className="mb-6 flex items-center gap-3 font-mono text-xs uppercase tracking-[0.14em] text-[#5C646D]">
            <span>SPEC-DRIVEN AGENT PIPELINE</span>
            <span className="h-3 w-px bg-[#E3DFD6]" aria-hidden="true" />
            <span className="text-[#2A8C6A]">MIT OPEN SOURCE</span>
          </div>

          <img
            src="/logo.png"
            alt="SpecFlow hardware robot mascot holding a blueprint scroll"
            width={96}
            height={96}
            className="mascot-float mb-6 h-24 w-24 rounded-2xl border border-[#E3DFD6] bg-[#FAF8F4] object-cover"
          />

          <h1 className="text-4xl font-bold tracking-[-0.025em] text-[#1E242B] sm:text-6xl sm:leading-[1.06]">
            Lock the spec before the agent writes a single line.
          </h1>

          <p className="mt-5 max-w-2xl text-base leading-relaxed text-[#5C646D] sm:text-lg">
            SpecFlow is an 8-skill spec-driven pipeline and zero-config CLI that writes
            version-controlled Markdown specifications into{' '}
            <code className="rounded border border-[#E3DFD6] bg-[#FFFFFF] px-1.5 py-0.5 font-mono text-sm text-[#1E242B]">
              docs/specflow/
            </code>{' '}
            and syncs natively across Claude Code, OpenAI Codex CLI, and universal{' '}
            <code className="rounded border border-[#E3DFD6] bg-[#FFFFFF] px-1.5 py-0.5 font-mono text-sm text-[#1E242B]">
              AGENTS.md
            </code>{' '}
            editors.
          </p>

          <div className="mt-8 flex w-full flex-col items-stretch justify-center gap-3 sm:w-auto sm:flex-row sm:items-center">
            <button
              type="button"
              onClick={handleCopy}
              aria-label="Copy npx specflow init command"
              className="tactile-btn flex h-12 items-center justify-between gap-4 rounded-lg border border-[#1E242B] bg-[#1E242B] px-4 font-mono text-sm text-[#FAF8F4] hover:border-[#2A8C6A] hover:bg-[#2A8C6A]"
            >
              <span className="flex items-center gap-2.5 whitespace-nowrap">
                <Terminal className="h-4 w-4 text-[#FAF8F4]" strokeWidth={1.5} />
                <span>{INIT_COMMAND}</span>
              </span>
              <span className="flex items-center gap-1.5 whitespace-nowrap border-l border-[#343D48] pl-3 text-xs text-[#FAF8F4]">
                {copied ? (
                  <>
                    <Check className="h-3.5 w-3.5" strokeWidth={1.5} />
                    <span>Copied</span>
                  </>
                ) : (
                  <>
                    <Copy className="h-3.5 w-3.5" strokeWidth={1.5} />
                    <span>Copy</span>
                  </>
                )}
              </span>
            </button>

            <a
              href="#machine"
              className="tactile-btn inline-flex h-12 items-center justify-center gap-2 whitespace-nowrap rounded-lg border border-[#E3DFD6] bg-[#FFFFFF] px-5 text-sm font-medium text-[#1E242B] hover:border-[#1E242B]"
            >
              <Box className="h-4 w-4 text-[#E86A4A]" strokeWidth={1.5} />
              <span>Play with 3D Machine</span>
            </a>
          </div>

          <span className="sr-only" aria-live="polite">
            {copied ? 'Command npx specflow init copied to clipboard.' : ''}
          </span>
        </div>

        {/* Authentic Brand Strip */}
        <div className="mt-12 border-t border-[#E3DFD6] pt-8">
          <p className="mb-4 text-center font-mono text-xs uppercase tracking-[0.14em] text-[#5C646D]">
            Native triggers &amp; zero-backend deployment
          </p>
          <div className="flex flex-wrap items-center justify-center gap-x-8 gap-y-4">
            <div className="flex items-center gap-2 text-sm font-medium text-[#1E242B]">
              <ClaudeLogo className="h-4 w-4 shrink-0" />
              <span>Claude Code</span>
              <span className="font-mono text-xs text-[#5C646D]">/</span>
            </div>
            <div className="flex items-center gap-2 text-sm font-medium text-[#1E242B]">
              <CodexLogo className="h-4 w-4 shrink-0 text-[#1E242B]" />
              <span>OpenAI Codex</span>
              <span className="font-mono text-xs text-[#5C646D]">$</span>
            </div>
            <div className="flex items-center gap-2 text-sm font-medium text-[#1E242B]">
              <CursorLogo className="h-4 w-4 shrink-0 text-[#1E242B]" />
              <span>Cursor</span>
              <span className="font-mono text-xs text-[#5C646D]">@</span>
            </div>
            <div className="flex items-center gap-2 text-sm font-medium text-[#1E242B]">
              <NpmLogo className="h-4 w-5 shrink-0" />
              <span>npm CLI</span>
            </div>
            <div className="flex items-center gap-2 text-sm font-medium text-[#1E242B]">
              <CloudflareLogo className="h-4 w-5 shrink-0" />
              <span>Cloudflare Pages</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
