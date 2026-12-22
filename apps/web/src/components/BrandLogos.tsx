import type { SVGProps } from 'react';

type LogoProps = SVGProps<SVGSVGElement>;

/** Authentic Claude (Anthropic) terracotta starburst mark (#D97757) */
export function ClaudeLogo({ className = 'h-4 w-4', ...props }: LogoProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
      className={className}
      {...props}
    >
      <path
        fill="#D97757"
        d="M12.95 2.02c-.52-.03-1.38-.03-1.9 0l-.55 7.45-4.88-5.65c-.38.35-.98.96-1.33 1.35l5.55 4.96-7.44.45c-.04.52-.04 1.38 0 1.9l7.45.55-5.65 4.88c.35.38.96.98 1.35 1.33l4.96-5.55.45 7.44c.52.04 1.38.04 1.9 0l.55-7.45 4.88 5.65c.38-.35.98-.96 1.33-1.35l-5.55-4.96 7.44-.45c.04-.52.04-1.38 0-1.9l-7.45-.55 5.65-4.88c-.35-.38-.96-.98-1.35-1.33l-4.96 5.55-.45-7.44Z"
      />
    </svg>
  );
}

/** Authentic OpenAI / Codex geometric blossom mark (currentColor) */
export function CodexLogo({ className = 'h-4 w-4', ...props }: LogoProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden="true"
      className={className}
      {...props}
    >
      <path d="M22.282 9.821a5.985 5.985 0 0 0-.516-4.91 6.046 6.046 0 0 0-6.51-2.9A6.065 6.065 0 0 0 4.981 4.18a5.985 5.985 0 0 0-3.998 2.9 6.046 6.046 0 0 0 .743 7.097 5.98 5.98 0 0 0 .51 4.911 6.051 6.051 0 0 0 6.515 2.9A5.985 5.985 0 0 0 13.26 24a6.056 6.056 0 0 0 5.772-4.206 5.99 5.99 0 0 0 3.997-2.9 6.056 6.056 0 0 0-.747-7.073ZM13.26 22.43a4.476 4.476 0 0 1-2.876-1.04l.141-.081 4.779-2.758a.795.795 0 0 0 .392-.681v-6.737l2.02 1.168a.071.071 0 0 1 .038.052v5.583a4.504 4.504 0 0 1-4.494 4.494ZM3.6 18.304a4.47 4.47 0 0 1-.535-3.014l.142.085 4.783 2.759a.771.771 0 0 0 .78 0l5.843-3.369v2.332a.08.08 0 0 1-.033.062L9.74 19.95a4.5 4.5 0 0 1-6.14-1.646ZM2.34 7.896a4.485 4.485 0 0 1 2.366-1.973V11.6a.766.766 0 0 0 .388.676l5.815 3.355-2.02 1.168a.076.076 0 0 1-.071 0l-4.83-2.786A4.504 4.504 0 0 1 2.34 7.896Zm16.597 3.855-5.833-3.387L15.119 7.2a.076.076 0 0 1 .071 0l4.83 2.791a4.494 4.494 0 0 1-.676 8.105v-5.678a.79.79 0 0 0-.407-.667Zm2.01-3.023-.141-.085-4.774-2.782a.776.776 0 0 0-.785 0L9.409 9.23V6.897a.066.066 0 0 1 .028-.061l4.83-2.787a4.5 4.5 0 0 1 6.68 4.66Zm-12.64 4.135-2.02-1.164a.08.08 0 0 1-.038-.057V6.075a4.5 4.5 0 0 1 7.375-3.453l-.142.08L8.704 5.46a.795.795 0 0 0-.393.681v6.722Zm1.097-2.365 2.602-1.5 2.607 1.5v2.999l-2.597 1.5-2.607-1.5-.005-2.999Z" />
    </svg>
  );
}

/** Authentic Cursor 3D isometric faceted cube mark (currentColor, flat facets) */
export function CursorLogo({ className = 'h-4 w-4', ...props }: LogoProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
      className={className}
      {...props}
    >
      <path d="M12 2 3.2 7.05v9.9L12 22l8.8-5.05v-9.9L12 2Z" fill="currentColor" fillOpacity="0.18" />
      <path d="M12 2 20.8 7.05 12 12.1 3.2 7.05 12 2Z" fill="currentColor" fillOpacity="0.45" />
      <path d="M12 12.1 20.8 7.05v9.9L12 22v-9.9Z" fill="currentColor" fillOpacity="0.92" />
      <path d="M12 12.1 3.2 7.05v9.9L12 22v-9.9Z" fill="currentColor" fillOpacity="0.65" />
      <path
        d="M12 2 20.8 7.05v9.9L12 22l-8.8-5.05v-9.9L12 2Z"
        stroke="currentColor"
        strokeWidth="1.2"
        strokeLinejoin="round"
      />
    </svg>
  );
}

/** Authentic Google Antigravity sculpted rounded-A floating arch glyph (flat solid, zero gradients) */
export function AntigravityLogo({ className = 'h-4 w-4', ...props }: LogoProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
      className={className}
      {...props}
    >
      <path
        fill="currentColor"
        d="M12 2.6c-2.05 0-3.42 1.24-4.56 3.92L3.16 17.05c-.62 1.48-.08 3.26 1.32 3.88 1.24.56 2.64.08 3.5-1.1 1.05-1.45 2.34-2.55 4.02-2.55s2.97 1.1 4.02 2.55c.86 1.18 2.26 1.66 3.5 1.1 1.4-.62 1.94-2.4 1.32-3.88L16.56 6.52C15.42 3.84 14.05 2.6 12 2.6Zm0 5.35c.58 0 1.04.4 1.48 1.46l2.44 5.95c-1.18-.88-2.48-1.36-3.92-1.36s-2.74.48-3.92 1.36l2.44-5.95c.44-1.06.9-1.46 1.48-1.46Z"
      />
    </svg>
  );
}

/** Authentic GitHub Octocat mark (currentColor) */
export function GitHubLogo({ className = 'h-4 w-4', ...props }: LogoProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden="true"
      className={className}
      {...props}
    >
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.53 1.032 1.53 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0 1 12 6.844a9.59 9.59 0 0 1 2.504.337c1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.02 10.02 0 0 0 22 12.017C22 6.484 17.522 2 12 2Z"
      />
    </svg>
  );
}

/** Authentic npm Registry red mark (#CB3837) */
export function NpmLogo({ className = 'h-4 w-4', ...props }: LogoProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
      className={className}
      {...props}
    >
      <rect x="1.5" y="6.5" width="21" height="11" rx="1" fill="#CB3837" />
      <path
        fill="#FFFFFF"
        d="M3.5 9.2h4v5.6h-1.4v-4.2H4.9v4.2H3.5V9.2Zm5.2 0h4v4.4h-2.6v1.8H8.7V9.2Zm1.4 1.4v1.6h1.2v-1.6h-1.2Zm3.8-1.4h6.6v5.6h-1.4v-4.2h-1.2v4.2h-1.4v-4.2h-1.2v4.2h-1.4V9.2Z"
      />
    </svg>
  );
}

/** Authentic Cloudflare orange cloud mark (#F38020) */
export function CloudflareLogo({ className = 'h-4 w-4', ...props }: LogoProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
      className={className}
      {...props}
    >
      <path
        fill="#F38020"
        d="M17.24 16.95H6.1c-1.93 0-3.5-1.54-3.5-3.44 0-1.67 1.2-3.08 2.83-3.39.47-2.34 2.55-4.1 5.05-4.1 2.38 0 4.4 1.6 4.98 3.82.34-.11.71-.17 1.09-.17 1.98 0 3.59 1.58 3.59 3.53 0 .25-.03.5-.08.74h-2.82v3.01Z"
      />
      <path
        fill="#F38020"
        d="M18.08 13.94h2.56c.53 0 .96.43.96.96v1.09c0 .53-.43.96-.96.96h-2.56v-3.01Z"
      />
    </svg>
  );
}
