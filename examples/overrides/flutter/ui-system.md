# Flutter UI system preferences

- Specify layouts in logical pixels and use adaptive constraints rather than
  assuming a device model. Define phone and tablet layouts and behavior across
  portrait and landscape orientations.
- Account for iOS and Android system insets, cutouts, gesture areas, and the
  on-screen keyboard. Keep important actions reachable and content scrollable
  when the available height shrinks.
- For each interactive surface, specify default, loading, empty, and error
  states. Describe offline messaging, available cached content, and recovery
  actions according to the locked product requirements.
- Specify readable text at increased system text scales, accessible semantics,
  focus order, touch targets, and reduced-motion behavior.
- Keep the canonical contrast, visual, and `1440px` / `820px` / `390px`
  responsive Hard Gates; phone and tablet checks are additional, not substitutes.
