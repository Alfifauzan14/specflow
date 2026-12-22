# Flutter QA environment notes

- From the Flutter project root, run `flutter analyze` and `flutter test`.
  Record the exact commands, exit codes, and observed test counts in the QA
  artifact, alongside all checks required by the canonical skill.
- On the supported iOS and Android targets, verify safe areas, keyboard insets,
  text scaling, and phone and tablet layouts. Record the devices or emulators
  and their outcomes; do not report an untested platform as passing.
- Exercise loading, empty, error, and offline states against the locked
  requirements. Disconnect and restore network access in a test environment;
  verify the visible state, permitted cached content, and recovery behavior.
- Preserve the canonical responsive, accessibility, traceability, and evidence
  Hard Gates. Record unavailable devices, skipped tests, or unresolved failures
  as gaps and leave the finish gate open.
