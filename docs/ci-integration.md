# Running SpecFlow Doctor in GitHub Actions

After initializing SpecFlow, commit the installed skills and configuration that
you want to audit. Doctor checks the files present in the checkout; it does not
initialize a repository or download missing configuration.

Add the following workflow as `.github/workflows/specflow-doctor.yml`:

```yaml
name: SpecFlow Doctor

on:
  pull_request:

permissions:
  contents: read

jobs:
  doctor:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: '22'
      - run: npx @alfifauzan/specflow doctor --strict
```

In strict mode, both failures and warnings produce a non-zero exit code and
fail the job. The audit checks:

1. Installed skills have valid YAML frontmatter, names, and descriptions.
2. Skill descriptions contain a negative trigger.
3. Each installed `SKILL.md` is under 500 lines.
4. `CLAUDE.md` imports `@AGENTS.md` when configured.
5. Claude settings include the required secret-read deny rules.
6. The Codex sandbox is configured safely.
7. Installed `ship-release` skills have the manual invocation lock.
8. Markdown files in `docs/specflow/` contain no recognized placeholders or
   anti-slop buzzwords.

Missing optional adapter configuration may result in warnings, which also fail
strict mode. Review the report and commit the required configuration before
enabling this gate.

For machine-readable output in the job log, add `--json`:

```bash
npx @alfifauzan/specflow doctor --strict --json
```

The JSON report includes the overall result, summary counts, and individual
checks; the exit code still reflects the strict result.
