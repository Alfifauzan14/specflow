# Next.js App Router UI preferences

- Describe shared layout and navigation in App Router layouts, and specify
  route-level loading, empty, error, and recovery states for each surface.
- Prefer Server Components for server-side data and static presentation. Mark
  the smallest interactive boundary as a Client Component when it needs state,
  event handlers, or browser APIs; keep secrets and privileged logic on the
  server.
- Specify accessible focus, keyboard navigation, and announcements for
  asynchronous and error states. Keep route content usable when loading or
  navigation fails.
- Retain the canonical contrast, visual, and `1440px` / `820px` / `390px`
  responsive Hard Gates. These App Router conventions do not replace them.
