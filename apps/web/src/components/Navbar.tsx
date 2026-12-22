import { Terminal } from 'lucide-react';
import { GitHubLogo } from './BrandLogos';

export function Navbar() {
  return (
    <header className="sticky top-0 z-40 border-b border-[#E3DFD6] bg-[#FAF8F4]">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-3 px-4 sm:px-6">
        <a
          href="#top"
          className="flex min-w-0 items-center gap-2.5 text-[#1E242B] transition-opacity hover:opacity-85"
        >
          <img
            src="/logo.png"
            alt="SpecFlow mascot"
            width={32}
            height={32}
            className="h-8 w-8 shrink-0 rounded-md border border-[#E3DFD6] bg-[#FAF8F4] object-cover"
          />
          <div className="flex items-baseline gap-2">
            <span className="text-base font-semibold tracking-tight text-[#1E242B]">
              SpecFlow
            </span>
            <span className="hidden font-mono text-xs text-[#5C646D] sm:inline">
              v1.0
            </span>
          </div>
        </a>

        <nav aria-label="Primary navigation" className="hidden items-center gap-6 md:flex">
          <a
            href="#machine"
            className="text-sm font-medium text-[#5C646D] transition-colors hover:text-[#1E242B]"
          >
            3D Machine
          </a>
          <a
            href="#workflow"
            className="text-sm font-medium text-[#5C646D] transition-colors hover:text-[#1E242B]"
          >
            Workflow
          </a>
          <a
            href="#guardrails"
            className="text-sm font-medium text-[#5C646D] transition-colors hover:text-[#1E242B]"
          >
            Guardrails
          </a>
          <a
            href="#skills"
            className="text-sm font-medium text-[#5C646D] transition-colors hover:text-[#1E242B]"
          >
            8 Skills
          </a>
          <a
            href="#faq"
            className="text-sm font-medium text-[#5C646D] transition-colors hover:text-[#1E242B]"
          >
            FAQ
          </a>
        </nav>

        <div className="flex shrink-0 items-center gap-2">
          <a
            href="https://github.com/alfifauzan14/specflow"
            target="_blank"
            rel="noreferrer"
            className="tactile-btn inline-flex h-10 items-center gap-2 whitespace-nowrap rounded-lg border border-[#E3DFD6] bg-[#FFFFFF] px-3 text-sm font-medium text-[#1E242B] hover:border-[#1E242B]"
          >
            <GitHubLogo className="h-4 w-4 text-[#1E242B]" />
            <span className="hidden sm:inline">GitHub</span>
          </a>
          <a
            href="#workflow"
            className="tactile-btn inline-flex h-10 items-center gap-2 whitespace-nowrap rounded-lg bg-[#1E242B] px-3.5 text-sm font-medium text-[#FAF8F4] hover:bg-[#2A8C6A]"
          >
            <Terminal className="h-4 w-4" strokeWidth={1.5} />
            <span>Quick Start</span>
          </a>
        </div>
      </div>
    </header>
  );
}
