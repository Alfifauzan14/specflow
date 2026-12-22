import { GitHubLogo } from './BrandLogos';

export function Footer() {
  return (
    <footer className="bg-[#FFFFFF]">
      <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
        <div className="flex flex-col justify-between gap-8 md:flex-row md:items-center">
          <div className="flex items-start gap-4">
            <img
              src="/logo.png"
              alt="SpecFlow mascot"
              width={56}
              height={56}
              className="h-14 w-14 shrink-0 rounded-xl border border-[#E3DFD6] bg-[#FAF8F4] object-cover"
            />
            <div>
              <p className="text-base font-semibold text-[#1E242B]">SpecFlow</p>
              <p className="mt-1 max-w-md text-sm leading-relaxed text-[#5C646D]">
                Open-source spec-driven AI coding agent skill pipeline &amp; CLI for Claude Code,
                OpenAI Codex CLI, Cursor, and universal AGENTS.md.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <a
              href="https://github.com/alfifauzan14/specflow"
              target="_blank"
              rel="noreferrer"
              className="tactile-btn inline-flex h-10 items-center gap-2 whitespace-nowrap rounded-lg border border-[#1E242B] bg-[#1E242B] px-4 text-sm font-medium text-[#FAF8F4] hover:border-[#2A8C6A] hover:bg-[#2A8C6A]"
            >
              <GitHubLogo className="h-4 w-4 text-[#FAF8F4]" />
              <span>Star on GitHub</span>
            </a>
            <a
              href="https://github.com/alfifauzan14/specflow/blob/main/CONTRIBUTING.md"
              target="_blank"
              rel="noreferrer"
              className="tactile-btn inline-flex h-10 items-center whitespace-nowrap rounded-lg border border-[#E3DFD6] bg-[#FAF8F4] px-4 text-sm font-medium text-[#1E242B] hover:border-[#1E242B]"
            >
              Contributing
            </a>
          </div>
        </div>

        <div className="mt-8 flex flex-col justify-between gap-3 border-t border-[#E3DFD6] pt-6 font-mono text-xs text-[#5C646D] sm:flex-row sm:items-center">
          <p>MIT License · Copyright © 2026 Alfi Fauzan (@alfifauzan14)</p>
          <p>Zero backend · Zero telemetry · Static on Cloudflare Pages</p>
        </div>
      </div>
    </footer>
  );
}
