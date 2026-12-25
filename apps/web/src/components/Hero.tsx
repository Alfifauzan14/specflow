import { useState } from 'react';
import { BookOpen, Check, Copy, Terminal } from 'lucide-react';
import { INIT_COMMAND } from '../data/landing';
import {
  AntigravityLogo,
  ClaudeLogo,
  CloudflareLogo,
  CodexLogo,
  CursorLogo,
  NpmLogo,
} from './BrandLogos';
import { Reveal } from './Reveal';

interface HeroProps {
  onOpenDocs: () => void;
}

export function Hero({ onOpenDocs }: HeroProps) {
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
    <section id="top" className="border-b border-[#E5E7EB] bg-[#FFFFFF]">
      <div className="mx-auto max-w-6xl px-4 pb-12 pt-10 sm:px-6 sm:pb-16 sm:pt-14">
        <div className="mx-auto flex max-w-2xl flex-col items-center text-center">
          <Reveal immediate>
            <img
              src="/logo.png"
              alt="SpecFlow robot mascot holding a blueprint scroll"
              width={96}
              height={96}
              className="mascot-float mb-5 h-24 w-24 object-contain mix-blend-multiply"
            />
          </Reveal>

          <Reveal variant="masked-heading" immediate delayMs={40}>
            <h1 className="text-4xl font-bold tracking-[-0.025em] text-[#181C20] sm:text-6xl sm:leading-[1.12]">
              Plan your project before AI writes code.
            </h1>
          </Reveal>

          <Reveal immediate delayMs={110}>
            <p className="mt-4 max-w-xl text-base leading-relaxed text-[#5A626A] [text-wrap:balance] sm:text-lg">
              An open-source workflow and offline CLI that turns your idea into clear, step-by-step
              specs in{' '}
              <code className="rounded bg-[#F6F7F8] px-1.5 py-0.5 font-mono text-[0.88em] font-medium text-[#181C20]">
                docs/specflow/
              </code>{' '}
              for <span className="whitespace-nowrap">Claude Code</span>,{' '}
              <span className="whitespace-nowrap">Codex CLI</span>, Cursor, and Antigravity.
            </p>
          </Reveal>

          <Reveal immediate delayMs={170} className="mt-7 w-full sm:w-auto">
            <div className="flex w-full flex-col items-stretch justify-center gap-3 sm:w-auto sm:flex-row sm:items-center">
              <button
                type="button"
                onClick={handleCopy}
                aria-label="Copy npx @alfifauzan/specflow init command"
                className="tactile-btn flex min-h-[48px] w-full items-center justify-between gap-2.5 overflow-hidden rounded-lg border border-[#181C20] bg-[#181C20] px-3 font-mono text-xs text-[#FFFFFF] hover:border-[#2A8C6A] hover:bg-[#2A8C6A] sm:w-auto sm:gap-4 sm:px-4 sm:text-sm"
              >
                <span className="flex min-w-0 flex-1 items-center gap-2 whitespace-nowrap sm:gap-2.5">
                  <Terminal className="h-4 w-4 shrink-0 text-[#FFFFFF]" strokeWidth={1.5} />
                  <span className="truncate">{INIT_COMMAND}</span>
                </span>
                <span className="flex shrink-0 items-center gap-1.5 whitespace-nowrap border-l border-[#2D333B] pl-2.5 text-xs text-[#FFFFFF] sm:pl-3">
                  {copied ? (
                    <>
                      <Check className="h-3.5 w-3.5" strokeWidth={1.5} />
                      <span className="hidden sm:inline">Copied</span>
                    </>
                  ) : (
                    <>
                      <Copy className="h-3.5 w-3.5" strokeWidth={1.5} />
                      <span className="hidden sm:inline">Copy</span>
                    </>
                  )}
                </span>
              </button>

              <a
                href="#/docs/quickstart"
                onClick={(event) => {
                  event.preventDefault();
                  onOpenDocs();
                }}
                className="tactile-btn inline-flex min-h-[48px] items-center justify-center gap-2 whitespace-nowrap rounded-lg border border-[#E5E7EB] bg-[#FFFFFF] px-5 text-sm font-medium text-[#181C20] hover:border-[#181C20]"
              >
                <BookOpen className="h-4 w-4 text-[#2A8C6A]" strokeWidth={1.5} />
                <span>Read Docs</span>
              </a>
            </div>
          </Reveal>

          <span className="sr-only" aria-live="polite">
            {copied ? 'Command npx @alfifauzan/specflow init copied to clipboard.' : ''}
          </span>
        </div>

        {/* Authentic Brand Strip */}
        <Reveal immediate delayMs={230}>
          <div className="mt-10 border-t border-[#E5E7EB] pt-7">
            <div className="flex flex-wrap items-center justify-center gap-x-7 gap-y-3">
              <div className="flex items-center gap-2 text-sm font-medium text-[#181C20]">
                <ClaudeLogo className="h-4 w-4 shrink-0" />
                <span>Claude Code</span>
              </div>
              <div className="flex items-center gap-2 text-sm font-medium text-[#181C20]">
                <CodexLogo className="h-4 w-4 shrink-0 text-[#181C20]" />
                <span>OpenAI Codex</span>
              </div>
              <div className="flex items-center gap-2 text-sm font-medium text-[#181C20]">
                <CursorLogo className="h-4 w-4 shrink-0 text-[#181C20]" />
                <span>Cursor</span>
              </div>
              <div className="flex items-center gap-2 text-sm font-medium text-[#181C20]">
                <AntigravityLogo className="h-4 w-4 shrink-0 text-[#181C20]" />
                <span>Antigravity</span>
              </div>
              <div className="flex items-center gap-2 text-sm font-medium text-[#181C20]">
                <NpmLogo className="h-4 w-5 shrink-0" />
                <span>npm CLI</span>
              </div>
              <div className="flex items-center gap-2 text-sm font-medium text-[#181C20]">
                <CloudflareLogo className="h-4 w-5 shrink-0" />
                <span>Cloudflare Pages</span>
              </div>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
