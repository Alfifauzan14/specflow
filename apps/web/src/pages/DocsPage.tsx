import { useEffect, useState } from 'react';
import { ArrowLeft, Check, Copy, Menu, Terminal, X } from 'lucide-react';
import rawSkillsData from '../data/skills.json';
import {
  CLI_COMMANDS,
  CLI_GLOBAL_FLAGS,
  DOC_PAGES,
  STACK_PRESET_LINKS,
  isValidDocSlug,
  type CliCommandSpec,
  type DocSlug,
} from '../data/docs';
import type { SkillRecord } from '../types/skill';
import { AntigravityLogo, ClaudeLogo, CodexLogo, CursorLogo } from '../components/BrandLogos';
import { Reveal } from '../components/Reveal';

export { isValidDocSlug, type DocSlug };

const SKILLS: readonly SkillRecord[] = rawSkillsData as SkillRecord[];

interface CopyBlockProps {
  title: string;
  code: string;
}

function CopyBlock({ title, code }: CopyBlockProps) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  };

  return (
    <div className="my-5 overflow-hidden rounded-xl border border-[#E5E7EB] bg-[#F6F7F8]">
      <div className="flex items-center justify-between gap-2 border-b border-[#E5E7EB] bg-[#FFFFFF] px-4 py-2.5">
        <span className="flex min-w-0 items-center gap-2 font-mono text-xs text-[#5A626A]">
          <Terminal className="h-3.5 w-3.5 shrink-0 text-[#2A8C6A]" strokeWidth={1.5} />
          <span className="truncate">{title}</span>
        </span>
        <button
          type="button"
          onClick={handleCopy}
          className="tactile-btn inline-flex min-h-[36px] shrink-0 items-center gap-1.5 whitespace-nowrap rounded-md border border-[#E5E7EB] bg-[#F6F7F8] px-2.5 font-mono text-xs font-medium text-[#181C20] hover:border-[#2A8C6A] hover:text-[#2A8C6A]"
        >
          {copied ? (
            <>
              <Check className="h-3.5 w-3.5 text-[#2A8C6A]" strokeWidth={1.5} />
              <span>Copied</span>
            </>
          ) : (
            <>
              <Copy className="h-3.5 w-3.5" strokeWidth={1.5} />
              <span>Copy</span>
            </>
          )}
        </button>
      </div>
      <pre className="whitespace-pre-wrap break-words p-4 font-mono text-xs leading-relaxed text-[#181C20]">
        <code>{code}</code>
      </pre>
    </div>
  );
}

function CommandCard({ command }: { command: CliCommandSpec }) {
  const [copied, setCopied] = useState(false);

  const handleCopyExample = async () => {
    try {
      await navigator.clipboard.writeText(command.example);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  };

  return (
    <div className="surface-card w-full min-w-0 rounded-xl border border-[#E5E7EB] bg-[#FFFFFF] p-4 hover:border-[#2A8C6A] sm:p-5">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h3 className="font-mono text-sm font-semibold text-[#181C20]">{command.name}</h3>
        <span className="font-mono text-[11px] text-[#5A626A]">{command.exitCodes}</span>
      </div>

      <p className="mt-1.5 font-mono text-xs text-[#2A8C6A] break-words">{command.usage}</p>
      <p className="mt-2 text-xs leading-relaxed text-[#5A626A]">{command.summary}</p>

      <div className="mt-3.5 overflow-hidden rounded-lg border border-[#E5E7EB] bg-[#F6F7F8]">
        <div className="divide-y divide-[#E5E7EB]">
          {command.flags.map((item) => (
            <div
              key={item.flag}
              className="flex flex-col gap-1 px-3 py-2.5 sm:flex-row sm:items-baseline sm:gap-4"
            >
              <code className="shrink-0 font-mono text-xs font-medium text-[#181C20] sm:w-44">
                {item.flag}
              </code>
              <span className="min-w-0 flex-1 text-xs leading-relaxed text-[#5A626A]">
                {item.description}
              </span>
            </div>
          ))}
        </div>
      </div>

      <div className="mt-3 flex flex-col gap-2 rounded-lg border border-[#E5E7EB] bg-[#FFFFFF] px-3 py-2.5 sm:flex-row sm:items-center sm:justify-between">
        <code className="block min-w-0 break-words font-mono text-xs leading-relaxed text-[#181C20]">
          {command.example}
        </code>
        <button
          type="button"
          onClick={handleCopyExample}
          className="tactile-btn inline-flex min-h-[34px] shrink-0 items-center justify-center gap-1.5 self-start whitespace-nowrap rounded-md border border-[#E5E7EB] bg-[#F6F7F8] px-2.5 font-mono text-xs font-medium text-[#181C20] hover:border-[#2A8C6A] hover:text-[#2A8C6A] sm:self-auto"
        >
          {copied ? (
            <>
              <Check className="h-3.5 w-3.5 text-[#2A8C6A]" strokeWidth={1.5} />
              <span>Copied</span>
            </>
          ) : (
            <>
              <Copy className="h-3.5 w-3.5" strokeWidth={1.5} />
              <span>Copy</span>
            </>
          )}
        </button>
      </div>
    </div>
  );
}

function QuickstartContent() {
  return (
    <div className="space-y-6">
      <p className="text-sm leading-relaxed text-[#5A626A]">
        Run the interactive setup wizard inside any empty or existing git repository. SpecFlow
        requires Node.js &gt;= 18 and makes zero runtime network calls.
      </p>

      <CopyBlock title="Interactive Wizard" code="npx @alfifauzan/specflow init" />

      <div className="space-y-3 pt-2">
        <h2 className="text-lg font-semibold text-[#181C20]">Complete CLI Reference</h2>
        <p className="text-sm leading-relaxed text-[#5A626A]">
          Every command supports <code className="font-mono text-xs text-[#181C20]">npx @alfifauzan/specflow &lt;command&gt;</code>{' '}
          (or <code className="font-mono text-xs text-[#181C20]">specflow &lt;command&gt;</code>{' '}
          when installed globally).
        </p>

        <div className="overflow-hidden rounded-xl border border-[#E5E7EB] bg-[#F6F7F8]">
          <div className="border-b border-[#E5E7EB] bg-[#FFFFFF] px-4 py-2.5">
            <p className="text-xs font-semibold text-[#181C20]">Global Flags</p>
          </div>
          <div className="divide-y divide-[#E5E7EB]">
            {CLI_GLOBAL_FLAGS.map((item) => (
              <div
                key={item.flag}
                className="flex flex-col gap-1 px-4 py-2.5 sm:flex-row sm:items-baseline sm:gap-4"
              >
                <code className="shrink-0 font-mono text-xs font-medium text-[#181C20] sm:w-44">
                  {item.flag}
                </code>
                <span className="min-w-0 flex-1 text-xs leading-relaxed text-[#5A626A]">
                  {item.description}
                </span>
              </div>
            ))}
          </div>
        </div>

        <div className="space-y-3 pt-1">
          {CLI_COMMANDS.map((command, idx) => (
            <Reveal key={command.name} delayMs={Math.min(idx * 55, 275)}>
              <CommandCard command={command} />
            </Reveal>
          ))}
        </div>
      </div>

      <div className="rounded-xl border border-[#E5E7EB] bg-[#F6F7F8] p-4 sm:p-5">
        <p className="text-sm font-semibold text-[#181C20]">Exit Code Contract</p>
        <ul className="mt-2.5 space-y-1.5 font-mono text-xs text-[#5A626A]">
          <li>
            <span className="font-semibold text-[#2A8C6A]">0</span> — Operation succeeded cleanly
          </li>
          <li>
            <span className="font-semibold text-[#E86A4A]">1</span> — Invalid input, path-traversal attempt, conflict, IO error, or failed doctor check
          </li>
          <li>
            <span className="font-semibold text-[#181C20]">2</span> — Interactive wizard cancelled by user (zero files modified)
          </li>
        </ul>
      </div>
    </div>
  );
}

function SkillsContent() {
  return (
    <div className="space-y-6">
      <p className="text-sm leading-relaxed text-[#5A626A]">
        Every canonical skill lives in{' '}
        <code className="font-mono text-xs text-[#181C20]">catalog/skills/&lt;name&gt;/SKILL.md</code>,
        stays slim under 180 lines via Progressive Disclosure into{' '}
        <code className="font-mono text-xs text-[#181C20]">references/</code>, embeds Anti-Slop
        principles (C-1 through C-5), and ends with a deterministic{' '}
        <code className="font-mono text-xs text-[#2A8C6A]">GATE: PASS</code> or{' '}
        <code className="font-mono text-xs text-[#E86A4A]">GATE: OPEN</code> handoff.
      </p>

      <div className="space-y-3">
        {SKILLS.map((skill, idx) => (
          <Reveal key={skill.name} delayMs={Math.min(idx * 55, 330)}>
            <div className="surface-card w-full min-w-0 rounded-xl border border-[#E5E7EB] bg-[#FFFFFF] p-4 hover:border-[#2A8C6A] sm:p-5">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <div className="flex flex-wrap items-center gap-2 font-mono text-sm">
                  <span className="font-bold text-[#2A8C6A]">{skill.stage}</span>
                  <span className="font-semibold text-[#181C20]">{skill.name}</span>
                  {skill.role === 'companion' && (
                    <span className="text-xs font-medium text-[#2A8C6A]">built-in companion</span>
                  )}
                  {skill.context === 'fork' && (
                    <span className="text-xs font-medium text-[#E86A4A]">context: fork</span>
                  )}
                  {skill.disableModelInvocation && (
                    <span className="text-xs font-medium text-[#E86A4A]">
                      disable-model-invocation: true
                    </span>
                  )}
                </div>
                <span className="font-mono text-xs text-[#5A626A]">
                  {skill.references.length > 0
                    ? `${skill.references.length} ${skill.references.length === 1 ? 'reference' : 'references'}`
                    : 'standalone'}
                </span>
              </div>
              <p className="mt-2 text-xs leading-relaxed text-[#5A626A]">{skill.description}</p>
              <div className="mt-3 flex flex-col gap-1 font-mono text-xs text-[#5A626A] sm:flex-row sm:flex-wrap sm:gap-x-6">
                <span className="break-words">
                  IN: <span className="text-[#181C20]">{skill.primaryInput}</span>
                </span>
                <span className="break-words">
                  OUT: <span className="text-[#181C20]">{skill.outputArtifact}</span>
                </span>
              </div>
            </div>
          </Reveal>
        ))}
      </div>
    </div>
  );
}

function AgentsContent() {
  return (
    <div className="space-y-6">
      <p className="text-sm leading-relaxed text-[#5A626A]">
        SpecFlow compiles a single canonical catalog into native agent conventions so teams mixing
        Claude Code, OpenAI Codex CLI, Cursor, and Google Antigravity never suffer instruction
        drift.
      </p>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 sm:gap-4">
        <Reveal delayMs={0} className="flex">
          <div className="surface-card w-full min-w-0 rounded-xl border border-[#E5E7EB] bg-[#F6F7F8] p-4 hover:border-[#181C20] sm:p-5">
            <div className="flex items-center gap-2 text-sm font-semibold text-[#181C20]">
              <ClaudeLogo className="h-4 w-4 shrink-0" />
              <span>Claude Code</span>
            </div>
            <p className="mt-2 font-mono text-xs font-semibold text-[#2A8C6A]">/deep-discover</p>
            <p className="mt-2 text-xs leading-relaxed text-[#5A626A]">
              Installs skills to <code className="font-mono text-[#181C20]">.claude/skills/</code>,
              wires <code className="font-mono text-[#181C20]">CLAUDE.md</code> to import{' '}
              <code className="font-mono text-[#181C20]">@AGENTS.md</code>, and adds secret read deny
              rules in <code className="font-mono text-[#181C20]">.claude/settings.json</code>.
            </p>
          </div>
        </Reveal>

        <Reveal delayMs={70} className="flex">
          <div className="surface-card w-full min-w-0 rounded-xl border border-[#E5E7EB] bg-[#F6F7F8] p-4 hover:border-[#181C20] sm:p-5">
            <div className="flex items-center gap-2 text-sm font-semibold text-[#181C20]">
              <CodexLogo className="h-4 w-4 shrink-0 text-[#181C20]" />
              <span>OpenAI Codex CLI</span>
            </div>
            <p className="mt-2 font-mono text-xs font-semibold text-[#2A8C6A]">$deep-discover</p>
            <p className="mt-2 text-xs leading-relaxed text-[#5A626A]">
              Installs skills to <code className="font-mono text-[#181C20]">.agents/skills/</code>,
              merges root <code className="font-mono text-[#181C20]">AGENTS.md</code>, and configures{' '}
              <code className="font-mono text-[#181C20]">sandbox_mode = &quot;workspace-write&quot;</code>{' '}
              in <code className="font-mono text-[#181C20]">.codex/config.toml</code>.
            </p>
          </div>
        </Reveal>

        <Reveal delayMs={140} className="flex">
          <div className="surface-card w-full min-w-0 rounded-xl border border-[#E5E7EB] bg-[#F6F7F8] p-4 hover:border-[#181C20] sm:p-5">
            <div className="flex items-center gap-2 text-sm font-semibold text-[#181C20]">
              <CursorLogo className="h-4 w-4 shrink-0 text-[#181C20]" />
              <span>Cursor &amp; Windsurf</span>
            </div>
            <p className="mt-2 font-mono text-xs font-semibold text-[#2A8C6A]">@deep-discover</p>
            <p className="mt-2 text-xs leading-relaxed text-[#5A626A]">
              Reads root <code className="font-mono text-[#181C20]">AGENTS.md</code> and{' '}
              <code className="font-mono text-[#181C20]">.agents/skills/</code> natively with zero
              duplicated rule files.
            </p>
          </div>
        </Reveal>

        <Reveal delayMs={210} className="flex">
          <div className="surface-card w-full min-w-0 rounded-xl border border-[#E5E7EB] bg-[#F6F7F8] p-4 hover:border-[#181C20] sm:p-5">
            <div className="flex items-center gap-2 text-sm font-semibold text-[#181C20]">
              <AntigravityLogo className="h-4 w-4 shrink-0 text-[#181C20]" />
              <span>Google Antigravity</span>
            </div>
            <p className="mt-2 font-mono text-xs font-semibold text-[#2A8C6A]">@deep-discover</p>
            <p className="mt-2 text-xs leading-relaxed text-[#5A626A]">
              Discovers root <code className="font-mono text-[#181C20]">AGENTS.md</code> and{' '}
              <code className="font-mono text-[#181C20]">.agents/skills/</code> automatically across
              agentic workflows.
            </p>
          </div>
        </Reveal>
      </div>

      <CopyBlock
        title="Clean Single-Agent Setup (--target)"
        code={`# Install only .agents/skills/ + AGENTS.md (zero .claude/ or .codex/ clutter)
npx @alfifauzan/specflow init --yes --target antigravity

# Install only Claude Code files (.claude/skills/, CLAUDE.md, AGENTS.md, settings.json)
npx @alfifauzan/specflow init --yes --target claude

# Combine specific targets (--agents remains supported as an alias)
npx @alfifauzan/specflow init --yes --target cursor,claude`}
      />

      <CopyBlock
        title="Syncing Canonical Catalog After Editing Skills"
        code={`npm run sync:catalog
npm run sync:check`}
      />
    </div>
  );
}

function SafetyContent() {
  return (
    <div className="space-y-6">
      <p className="text-sm leading-relaxed text-[#5A626A]">
        SpecFlow is engineered to protect existing repository configs, secrets, and release
        branches without ever silently clobbering user files.
      </p>

      <div className="divide-y divide-[#E5E7EB] rounded-xl border border-[#E5E7EB] bg-[#FFFFFF]">
        <div className="p-4 sm:p-5">
          <p className="text-sm font-semibold text-[#181C20]">Deterministic Markdown Sentinels</p>
          <p className="mt-1 text-xs leading-relaxed text-[#5A626A]">
            <code className="font-mono text-[#181C20]">AGENTS.md</code> and{' '}
            <code className="font-mono text-[#181C20]">CLAUDE.md</code> only update content between{' '}
            <code className="font-mono text-[#181C20]">&lt;!-- specflow:start --&gt;</code> and{' '}
            <code className="font-mono text-[#181C20]">&lt;!-- specflow:end --&gt;</code>. Custom
            team instructions above or below stay untouched byte-for-byte.
          </p>
        </div>
        <div className="p-4 sm:p-5">
          <p className="text-sm font-semibold text-[#181C20]">Malformed JSON Recovery</p>
          <p className="mt-1 text-xs leading-relaxed text-[#5A626A]">
            If <code className="font-mono text-[#181C20]">.claude/settings.json</code> fails strict{' '}
            <code className="font-mono text-[#181C20]">JSON.parse</code>, SpecFlow preserves your
            original file untouched and emits{' '}
            <code className="font-mono text-[#181C20]">.claude/settings.specflow-suggested.json</code>.
          </p>
        </div>
        <div className="p-4 sm:p-5">
          <p className="text-sm font-semibold text-[#181C20]">Strict Path-Traversal Whitelist</p>
          <p className="mt-1 text-xs leading-relaxed text-[#5A626A]">
            Both <code className="font-mono text-[#181C20]">specflow add &lt;skill&gt;</code> and{' '}
            <code className="font-mono text-[#181C20]">specflow override &lt;stack&gt;</code>{' '}
            strictly validate input against <code className="font-mono text-[#181C20]">^[a-z0-9-]+$</code>{' '}
            and bundled catalog IDs, rejecting <code className="font-mono text-[#181C20]">..</code>,{' '}
            <code className="font-mono text-[#181C20]">/</code>, and{' '}
            <code className="font-mono text-[#181C20]">\</code>. Override installation also runs an
            atomic pre-flight conflict check so locally edited overrides are never partially
            overwritten without <code className="font-mono text-[#181C20]">--force</code>.
          </p>
        </div>
      </div>

      <CopyBlock
        title=".claude/settings.json (Opt-In Secret Deny Rules)"
        code={`{
  "permissions": {
    "deny": [
      "Read(.env)",
      "Read(.env.*)",
      "Read(**/*.pem)",
      "Read(**/*.key)"
    ]
  }
}`}
      />

      <CopyBlock
        title=".codex/config.toml (Opt-In Sandbox Guardrail)"
        code={`# SpecFlow safe Codex sandbox guardrail
sandbox_mode = "workspace-write"`}
      />
    </div>
  );
}

function OverridesContent() {
  return (
    <div className="space-y-6">
      <p className="text-sm leading-relaxed text-[#5A626A]">
        Every SpecFlow skill separates <strong>Hard Gates</strong> (non-negotiable security, test,
        and accuracy invariants) from <strong>Purpose Gates</strong> (domain and team style
        preferences).
      </p>

      <p className="text-sm leading-relaxed text-[#5A626A]">
        To customize Purpose Gates without forking canonical skills, create an optional Markdown
        file at{' '}
        <code className="font-mono text-xs text-[#181C20]">
          .specflow/overrides/&lt;skill-name&gt;.md
        </code>
        . Agents load it automatically before executing that stage while Hard Gates stay locked.
      </p>

      <CopyBlock
        title=".specflow/overrides/ui-system.md (Example)"
        code={`# Repository Purpose Gate Overrides — ui-system

- Canvas: Pure White (#FFFFFF) with Cool Studio Gray (#F6F7F8) stages.
- Primary brand accent: Sage Teal (#2A8C6A); secondary hardware accent: Soft Coral (#E86A4A).
- Static hosting target: Cloudflare Pages with strict public/_headers.`}
      />

      <CopyBlock
        title=".specflow/overrides/db-schema.md (Example)"
        code={`# Repository Purpose Gate Overrides — db-schema

- Primary key standard: UUIDv7 across all domain tables.
- Audit retention: soft-delete customer entities with deleted_at TIMESTAMPTZ.`}
      />

      <CopyBlock
        title="Install a Bundled Stack Preset Offline"
        code={`# List all bundled stack override presets
npx @alfifauzan/specflow override --list

# Preview changes without touching disk
npx @alfifauzan/specflow override nextjs-app-router --dry-run

# Apply preset safely into .specflow/overrides/
npx @alfifauzan/specflow override nextjs-app-router`}
      />

      <div className="rounded-xl border border-[#E5E7EB] bg-[#FFFFFF] p-4 sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="text-sm font-semibold text-[#181C20]">
            Bundled Stack Presets (<code className="font-mono text-xs">examples/overrides/</code>)
          </p>
          <a
            href="https://github.com/alfifauzan14/specflow/blob/main/examples/overrides/README.md"
            target="_blank"
            rel="noopener noreferrer"
            className="text-xs font-medium text-[#2A8C6A] hover:underline"
          >
            Browse all presets →
          </a>
        </div>
        <p className="mt-1.5 text-xs leading-relaxed text-[#5A626A]">
          <code className="font-mono text-[#181C20]">specflow init</code> stays framework-neutral
          while automatically detecting Next.js, Laravel, Flutter, and Go repositories to suggest
          matching presets without auto-installing them. Install any preset offline with{' '}
          <code className="font-mono text-[#181C20]">specflow override &lt;stack&gt;</code>:
        </p>
        <div className="mt-4 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
          {STACK_PRESET_LINKS.map((preset) => (
            <a
              key={preset.name}
              href={preset.href}
              target="_blank"
              rel="noopener noreferrer"
              className="surface-card flex items-center justify-between gap-3 rounded-lg border border-[#E5E7EB] bg-[#F6F7F8] px-3.5 py-2.5 transition-colors hover:border-[#2A8C6A] hover:bg-[#FFFFFF]"
            >
              <div className="min-w-0">
                <p className="truncate text-xs font-semibold text-[#181C20]">{preset.name}</p>
                <p className="mt-0.5 truncate font-mono text-[11px] text-[#5A626A]">
                  {preset.files}
                </p>
              </div>
              <span className="shrink-0 font-mono text-xs text-[#5A626A]">→</span>
            </a>
          ))}
        </div>
      </div>
    </div>
  );
}

function DoctorContent() {
  return (
    <div className="space-y-6">
      <p className="text-sm leading-relaxed text-[#5A626A]">
        Run <code className="font-mono text-xs text-[#181C20]">npx @alfifauzan/specflow doctor --strict</code>{' '}
        locally or in GitHub Actions to enforce all 8 deterministic checks before merging pull
        requests.
      </p>

      <div className="rounded-xl border border-[#E5E7EB] bg-[#F6F7F8] p-4 sm:p-5">
        <p className="text-sm font-semibold text-[#181C20]">All 8 Deterministic Doctor Checks</p>
        <ol className="mt-3 list-decimal space-y-1.5 pl-5 text-xs leading-relaxed text-[#5A626A]">
          <li>Valid YAML frontmatter across installed skills</li>
          <li>Explicit negative triggers (&quot;Do not use for...&quot;) in every skill description</li>
          <li>Strict &lt; 500 line cap on every installed <code className="font-mono text-[#181C20]">SKILL.md</code></li>
          <li>Root <code className="font-mono text-[#181C20]">CLAUDE.md</code> imports <code className="font-mono text-[#181C20]">@AGENTS.md</code> <em>(adapter-aware: skipped cleanly on single-agent non-Claude setups)</em></li>
          <li><code className="font-mono text-[#181C20]">.claude/settings.json</code> denies reading <code className="font-mono text-[#181C20]">.env</code>, <code className="font-mono text-[#181C20]">*.pem</code>, and <code className="font-mono text-[#181C20]">*.key</code> <em>(adapter-aware when Claude is configured)</em></li>
          <li><code className="font-mono text-[#181C20]">.codex/config.toml</code> enforces safe <code className="font-mono text-[#181C20]">sandbox_mode</code> <em>(adapter-aware when Codex is configured)</em></li>
          <li><code className="font-mono text-[#181C20]">ship-release</code> enforces <code className="font-mono text-[#181C20]">disable-model-invocation: true</code></li>
          <li><code className="font-mono text-[#181C20]">docs/specflow/</code> contains zero unresolved placeholders or AI-slop buzzwords</li>
        </ol>
      </div>

      <CopyBlock
        title=".github/workflows/specflow-doctor.yml"
        code={`name: SpecFlow Doctor
on:
  push:
    branches: [main]
  pull_request:
    branches: [main]

permissions:
  contents: read

jobs:
  audit:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: "22"
      - run: npx @alfifauzan/specflow doctor --strict`}
      />
    </div>
  );
}

interface DocsPageProps {
  slug: DocSlug;
  onNavigate: (hash: string) => void;
}

export function DocsPage({ slug, onNavigate }: DocsPageProps) {
  const [drawerOpen, setDrawerOpen] = useState(false);

  const currentIndex = DOC_PAGES.findIndex((page) => page.slug === slug);
  const currentPage = DOC_PAGES[currentIndex] ?? DOC_PAGES[0]!;
  const prevPage = currentIndex > 0 ? DOC_PAGES[currentIndex - 1] ?? null : null;
  const nextPage =
    currentIndex >= 0 && currentIndex < DOC_PAGES.length - 1
      ? DOC_PAGES[currentIndex + 1] ?? null
      : null;

  useEffect(() => {
    if (!drawerOpen) {
      return;
    }
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setDrawerOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [drawerOpen]);

  const selectDocPage = (targetSlug: DocSlug) => {
    setDrawerOpen(false);
    onNavigate(`#/docs/${targetSlug}`);
  };

  const renderPageContent = () => {
    switch (slug) {
      case 'quickstart':
        return <QuickstartContent />;
      case 'skills':
        return <SkillsContent />;
      case 'agents':
        return <AgentsContent />;
      case 'safety':
        return <SafetyContent />;
      case 'overrides':
        return <OverridesContent />;
      case 'doctor':
        return <DoctorContent />;
    }
  };

  return (
    <div className="bg-[#FFFFFF]">
      {/* Mobile Sticky Sub-Header (Active Title left + Menu Drawer button right) */}
      <div className="sticky top-16 z-30 border-b border-[#E5E7EB] bg-[#FFFFFF] px-4 py-2.5 lg:hidden">
        <div className="flex items-center justify-between gap-3">
          <span className="truncate text-sm font-semibold text-[#181C20]">
            {currentPage.title}
          </span>
          <button
            type="button"
            aria-label="Open documentation menu"
            aria-expanded={drawerOpen}
            onClick={() => setDrawerOpen(true)}
            className="tactile-btn inline-flex min-h-[40px] shrink-0 items-center gap-2 whitespace-nowrap rounded-lg border border-[#E5E7EB] bg-[#F6F7F8] px-3 font-mono text-xs font-medium text-[#181C20] hover:border-[#181C20]"
          >
            <Menu className="h-4 w-4" strokeWidth={1.5} />
            <span>Menu</span>
          </button>
        </div>
      </div>

      {/* Mobile Right-Side Slide-Over Drawer */}
      {drawerOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Documentation navigation"
          className="fixed inset-0 z-50 flex justify-end bg-[#181C20]/50 lg:hidden"
          onClick={(event) => {
            if (event.target === event.currentTarget) {
              setDrawerOpen(false);
            }
          }}
        >
          <div className="flex h-full w-72 max-w-[85vw] flex-col border-l border-[#E5E7EB] bg-[#FFFFFF] p-5">
            <div className="flex items-center justify-between border-b border-[#E5E7EB] pb-4">
              <span className="text-sm font-semibold text-[#181C20]">Documentation</span>
              <button
                type="button"
                aria-label="Close documentation menu"
                onClick={() => setDrawerOpen(false)}
                className="tactile-btn inline-flex h-10 w-10 items-center justify-center rounded-lg border border-[#E5E7EB] bg-[#F6F7F8] text-[#181C20]"
              >
                <X className="h-4 w-4" strokeWidth={1.5} />
              </button>
            </div>

            <nav className="mt-4 flex-1 space-y-1 overflow-y-auto">
              {DOC_PAGES.map((page, index) => {
                const active = page.slug === slug;
                return (
                  <button
                    key={page.slug}
                    type="button"
                    onClick={() => selectDocPage(page.slug)}
                    className={`flex min-h-[44px] w-full items-center gap-3 rounded-lg px-3 text-left text-sm transition-colors ${
                      active
                        ? 'bg-[#F6F7F8] font-semibold text-[#2A8C6A]'
                        : 'text-[#5A626A] hover:bg-[#F6F7F8] hover:text-[#181C20]'
                    }`}
                  >
                    <span className="font-mono text-xs text-[#5A626A]">
                      {String(index + 1).padStart(2, '0')}
                    </span>
                    <span>{page.shortTitle}</span>
                  </button>
                );
              })}
            </nav>

            <div className="border-t border-[#E5E7EB] pt-4">
              <a
                href="#/"
                onClick={(event) => {
                  event.preventDefault();
                  setDrawerOpen(false);
                  onNavigate('#/');
                }}
                className="inline-flex min-h-[44px] w-full items-center gap-2 font-mono text-xs font-medium text-[#5A626A] hover:text-[#181C20]"
              >
                <ArrowLeft className="h-3.5 w-3.5" strokeWidth={1.5} />
                <span>Back to Overview</span>
              </a>
            </div>
          </div>
        </div>
      )}

      {/* Main Layout: LEFT Sticky Sidebar + Right Scrolling Content */}
      <div className="mx-auto flex max-w-6xl items-start gap-10 px-4 py-8 sm:px-6 lg:gap-12 lg:py-12">
        {/* Pinned Sticky LEFT Sidebar on Desktop (lg+) */}
        <aside
          aria-label="Documentation pages"
          className="hidden lg:sticky lg:top-20 lg:block lg:h-[calc(100vh-5rem)] lg:w-60 lg:shrink-0 lg:overflow-y-auto lg:border-r lg:border-[#E5E7EB] lg:pr-6"
        >
          <a
            href="#/"
            onClick={(event) => {
              event.preventDefault();
              onNavigate('#/');
            }}
            className="mb-5 inline-flex min-h-[40px] items-center gap-1.5 font-mono text-xs font-medium text-[#5A626A] hover:text-[#181C20]"
          >
            <ArrowLeft className="h-3.5 w-3.5" strokeWidth={1.5} />
            <span>Back to Overview</span>
          </a>

          <p className="mb-2.5 text-xs font-semibold text-[#181C20]">Documentation</p>

          <nav className="space-y-1">
            {DOC_PAGES.map((page, index) => {
              const active = page.slug === slug;
              return (
                <a
                  key={page.slug}
                  href={`#/docs/${page.slug}`}
                  onClick={(event) => {
                    event.preventDefault();
                    selectDocPage(page.slug);
                  }}
                  className={`flex min-h-[40px] items-center gap-2.5 rounded-lg px-3 text-sm transition-colors ${
                    active
                      ? 'bg-[#F6F7F8] font-semibold text-[#2A8C6A]'
                      : 'text-[#5A626A] hover:bg-[#F6F7F8] hover:text-[#181C20]'
                  }`}
                >
                  <span className="font-mono text-[11px] text-[#5A626A]">
                    {String(index + 1).padStart(2, '0')}
                  </span>
                  <span>{page.shortTitle}</span>
                </a>
              );
            })}
          </nav>
        </aside>

        {/* Single Active Documentation Page */}
        <article key={slug} className="step-fade-in min-w-0 flex-1">
          <header className="mb-8 border-b border-[#E5E7EB] pb-6">
            <Reveal key={`${slug}-title`} variant="masked-heading" immediate>
              <h1 className="text-3xl font-bold tracking-tight text-[#181C20] sm:text-4xl">
                {currentPage.title}
              </h1>
            </Reveal>
            <Reveal key={`${slug}-summary`} immediate delayMs={60}>
              <p className="mt-2.5 max-w-2xl text-base leading-relaxed text-[#5A626A]">
                {currentPage.summary}
              </p>
            </Reveal>
          </header>

          {renderPageContent()}

          {/* Minimal Small Text Previous / Next Links */}
          <nav
            aria-label="Pagination"
            className="mt-10 flex items-center justify-between gap-4 border-t border-[#E5E7EB] pt-6 text-sm"
          >
            {prevPage ? (
              <a
                href={`#/docs/${prevPage.slug}`}
                onClick={(event) => {
                  event.preventDefault();
                  selectDocPage(prevPage.slug);
                }}
                className="min-w-0 truncate text-[#5A626A] transition-colors hover:text-[#181C20]"
              >
                ← {prevPage.title}
              </a>
            ) : (
              <span />
            )}

            {nextPage ? (
              <a
                href={`#/docs/${nextPage.slug}`}
                onClick={(event) => {
                  event.preventDefault();
                  selectDocPage(nextPage.slug);
                }}
                className="min-w-0 truncate text-right text-[#5A626A] transition-colors hover:text-[#181C20]"
              >
                {nextPage.title} →
              </a>
            ) : (
              <span />
            )}
          </nav>
        </article>
      </div>
    </div>
  );
}
