import { useEffect, useState } from 'react';
import { BookOpen } from 'lucide-react';
import { GitHubLogo } from './BrandLogos';

export type AppRoute = 'home' | 'docs';

interface NavbarProps {
  route: AppRoute;
  onNavigate: (hash: string) => void;
}

export function Navbar({ route, onNavigate }: NavbarProps) {
  const [scrollProgress, setScrollProgress] = useState(0);

  useEffect(() => {
    let rafId = 0;

    const updateProgress = () => {
      rafId = 0;
      const doc = document.documentElement;
      const maxScroll = Math.max(0, doc.scrollHeight - window.innerHeight);
      const next = maxScroll > 0 ? Math.min(1, Math.max(0, window.scrollY / maxScroll)) : 0;
      setScrollProgress(next);
    };

    const scheduleUpdate = () => {
      if (rafId === 0) {
        rafId = window.requestAnimationFrame(updateProgress);
      }
    };

    updateProgress();
    window.addEventListener('scroll', scheduleUpdate, { passive: true });
    window.addEventListener('resize', scheduleUpdate, { passive: true });

    return () => {
      if (rafId !== 0) {
        window.cancelAnimationFrame(rafId);
      }
      window.removeEventListener('scroll', scheduleUpdate);
      window.removeEventListener('resize', scheduleUpdate);
    };
  }, [route]);

  return (
    <header className="sticky top-0 z-40 border-b border-[#E5E7EB] bg-[#FFFFFF]">
      {/* Subtle 2px Sage Teal scroll-progress hairline pinned at top edge */}
      <div className="pointer-events-none absolute inset-x-0 top-0 h-[2px] bg-transparent" aria-hidden="true">
        <div
          className="h-full w-full origin-left bg-[#2A8C6A] will-change-transform"
          style={{ transform: `scaleX(${scrollProgress})` }}
        />
      </div>

      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-3 px-4 sm:px-6">
        <a
          href="#/"
          onClick={(event) => {
            event.preventDefault();
            onNavigate('#/');
          }}
          className="flex min-w-0 items-center gap-2 text-[#181C20] transition-opacity hover:opacity-80"
        >
          <img
            src="/logo.png"
            alt="SpecFlow mascot"
            width={32}
            height={32}
            className="h-8 w-8 shrink-0 object-contain mix-blend-multiply"
          />
          <span className="text-base font-semibold tracking-tight text-[#181C20]">SpecFlow</span>
        </a>

        <nav aria-label="Primary navigation" className="hidden items-center gap-6 md:flex">
          <a
            href="#/"
            onClick={(event) => {
              event.preventDefault();
              onNavigate('#/');
            }}
            className={`text-sm font-medium transition-colors ${
              route === 'home' ? 'text-[#181C20]' : 'text-[#5A626A] hover:text-[#181C20]'
            }`}
          >
            Overview
          </a>
          <a
            href="#machine"
            onClick={(event) => {
              event.preventDefault();
              onNavigate('#machine');
            }}
            className="text-sm font-medium text-[#5A626A] transition-colors hover:text-[#181C20]"
          >
            Console
          </a>
          <a
            href="#workflow"
            onClick={(event) => {
              event.preventDefault();
              onNavigate('#workflow');
            }}
            className="text-sm font-medium text-[#5A626A] transition-colors hover:text-[#181C20]"
          >
            Workflow
          </a>
          <a
            href="#skills"
            onClick={(event) => {
              event.preventDefault();
              onNavigate('#skills');
            }}
            className="text-sm font-medium text-[#5A626A] transition-colors hover:text-[#181C20]"
          >
            8 Skills
          </a>
          <a
            href="#/docs/quickstart"
            onClick={(event) => {
              event.preventDefault();
              onNavigate('#/docs/quickstart');
            }}
            className={`text-sm font-medium transition-colors ${
              route === 'docs' ? 'text-[#2A8C6A]' : 'text-[#5A626A] hover:text-[#181C20]'
            }`}
          >
            Docs
          </a>
        </nav>

        <div className="flex shrink-0 items-center gap-2">
          <a
            href="https://github.com/alfifauzan14/specflow"
            target="_blank"
            rel="noopener noreferrer"
            aria-label="SpecFlow on GitHub"
            className="tactile-btn inline-flex min-h-[44px] items-center justify-center gap-2 whitespace-nowrap rounded-lg border border-[#E5E7EB] bg-[#FFFFFF] px-3 text-sm font-medium text-[#181C20] hover:border-[#181C20]"
          >
            <GitHubLogo className="h-4 w-4 text-[#181C20]" />
            <span className="hidden sm:inline">GitHub</span>
          </a>
          <a
            href="#/docs/quickstart"
            onClick={(event) => {
              event.preventDefault();
              onNavigate('#/docs/quickstart');
            }}
            className={`tactile-btn inline-flex min-h-[44px] items-center justify-center gap-2 whitespace-nowrap rounded-lg px-3.5 text-sm font-medium ${
              route === 'docs'
                ? 'bg-[#2A8C6A] text-[#FFFFFF] hover:bg-[#227457]'
                : 'bg-[#181C20] text-[#FFFFFF] hover:bg-[#2A8C6A]'
            }`}
          >
            <BookOpen className="h-4 w-4" strokeWidth={1.5} />
            <span>Docs</span>
          </a>
        </div>
      </div>
    </header>
  );
}
