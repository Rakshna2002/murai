# Local preview checks
Node 24, Windows, headless Edge. Synthetic inputs only.

- npm test passed 8 cases covering dependency validity, undo, conditional requirements, invalid saved state, intake, recovery scope, ambiguity and model output boundaries.
- npm run lint finished with 17 warnings (CSS cascade and reduced-motion overrides) and 12 style suggestions. No errors. npm run release passed strict typing and bundling with Lucide module directive warnings.
- npm run e2e passed. Widths 320, 390, 820 and 1366 had no workspace axe violations or horizontal overflow. Enter/Escape opened and closed resources. Guest storage, reload, recovery, card editing and preview, isolated clipboard stub, personal intake with hostile text, completion, erase and denied storage passed. Standalone smoke covered rendering and new journey dialog.
- Simulated unavailable local model passed with the Ollama route aborted. No live model benchmark, real clipboard guarantee, participant outcomes, full screen reader audit, other browser engine checks or independent institutional review.
- [Desktop](workspace.png) · [Phone](phone.png). Screens are practice data.
