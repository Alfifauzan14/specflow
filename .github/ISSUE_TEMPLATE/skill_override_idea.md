---
name: Skill Override or Domain Idea
about: Propose a new .specflow/overrides/ recipe, domain checklist, or canonical skill enhancement
title: "[override]: "
labels: enhancement
assignees: ""
---

## Target Skill or Domain
Which canonical skill (`deep-discover`, `spec-docs`, `db-schema`, `ui-system`, `build-slice`, `security-audit`, `verify-qa`, `ship-release`) or domain stack (e.g., mobile, CLI, fintech, multi-tenant SaaS) does this idea cover?

## Problem or Failure Mode
Describe the recurring agent mistake, edge case, or workflow gap this override or checklist solves.

## Proposed Override or Reference Addition
Share the concrete Purpose Gate rule, `.specflow/overrides/<skill>.md` snippet, or checklist items:

```markdown
# Example .specflow/overrides/<skill>.md
- Rule 1
- Rule 2
```

## Hard Gate Alignment
- [ ] Preserves all SpecFlow Hard Gates (never weakens security, testing, or manual release locks)
- [ ] Keeps `SKILL.md` strictly under 500 lines via Progressive Disclosure (`references/`)
- [ ] Written in crisp, plain English with zero marketing fluff or placeholders
