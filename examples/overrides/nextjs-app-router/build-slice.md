# Next.js App Router slice preferences

- Keep TypeScript strict and preserve the Server/Client Component boundary.
  Do not pass secrets or server-only objects into client-rendered code.
- Validate route-handler inputs at the server boundary, enforce the locked
  authentication and authorization rules, and return explicit error responses.
  Do not trust client-side validation as the only check.
- Add focused Vitest tests for slice logic and failure cases, and Playwright
  checks for the relevant user journey and keyboard interaction when the slice
  includes UI. Use the repository's existing test setup and commands.
- Run the repository's typecheck, build, and relevant test commands before
  marking the single selected task complete. Preserve all canonical security,
  testing, and manual release Hard Gates.
