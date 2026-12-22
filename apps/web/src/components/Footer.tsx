interface FooterProps {
  onNavigate: (hash: string) => void;
}

const FOOTER_LINKS = [
  { label: 'Docs', href: '#/docs/quickstart', external: false },
  { label: 'GitHub', href: 'https://github.com/alfifauzan14/specflow', external: true },
  { label: 'npm', href: 'https://www.npmjs.com/package/@alfifauzan/specflow', external: true },
  { label: 'Security', href: 'https://github.com/alfifauzan14/specflow/blob/main/SECURITY.md', external: true },
  { label: 'License', href: 'https://github.com/alfifauzan14/specflow/blob/main/LICENSE', external: true },
] as const;

export function Footer({ onNavigate }: FooterProps) {
  return (
    <footer className="bg-[#FFFFFF]">
      <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 sm:py-12">
        {/* Top Row: Mascot + 1-line Tagline left, Horizontal OSS Links right */}
        <div className="flex flex-col items-center gap-5 text-center sm:flex-row sm:items-center sm:justify-between sm:text-left">
          <div className="flex flex-col items-center gap-3 sm:flex-row sm:gap-3.5">
            <img
              src="/logo.png"
              alt="SpecFlow mascot"
              width={48}
              height={48}
              className="h-12 w-12 shrink-0 object-contain mix-blend-multiply"
            />
            <div>
              <p className="text-base font-semibold text-[#181C20]">SpecFlow</p>
              <p className="mt-0.5 text-sm text-[#5A626A]">
                Spec-driven AI coding agent skill pipeline &amp; CLI.
              </p>
            </div>
          </div>

          <nav
            aria-label="Footer navigation"
            className="flex flex-wrap items-center justify-center gap-x-5 gap-y-2 sm:justify-end"
          >
            {FOOTER_LINKS.map((link) =>
              link.external ? (
                <a
                  key={link.label}
                  href={link.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[40px] items-center whitespace-nowrap text-sm font-medium text-[#5A626A] transition-colors hover:text-[#181C20]"
                >
                  {link.label}
                </a>
              ) : (
                <a
                  key={link.label}
                  href={link.href}
                  onClick={(event) => {
                    event.preventDefault();
                    onNavigate(link.href);
                  }}
                  className="inline-flex min-h-[40px] items-center whitespace-nowrap text-sm font-medium text-[#5A626A] transition-colors hover:text-[#181C20]"
                >
                  {link.label}
                </a>
              ),
            )}
          </nav>
        </div>

        {/* Bottom Hairline Divider — 3 crisp centered single lines on mobile, clean left/right row on desktop */}
        <div className="mt-8 flex flex-col items-center gap-1 border-t border-[#E5E7EB] pt-6 text-center text-xs leading-relaxed text-[#5A626A] sm:flex-row sm:items-center sm:justify-between sm:gap-4 sm:text-left">
          <p className="whitespace-nowrap">MIT License · © 2026 Alfi Fauzan (@alfifauzan14)</p>
          <p className="flex flex-col items-center gap-1 sm:block">
            <span className="whitespace-nowrap">Zero backend · Zero telemetry</span>
            <span className="hidden sm:inline"> · </span>
            <span className="whitespace-nowrap">Static on Cloudflare Pages</span>
          </p>
        </div>
      </div>
    </footer>
  );
}
