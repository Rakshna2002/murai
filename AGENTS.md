# Murai
Help learners navigate institutional processes and recover from blockers. Read docs/RELEASE_SCOPE.md, docs/FEATURE_INVENTORY.md and docs/ARCHITECTURE.md before changes. Await initial owner approval.

- Keep strict TypeScript domain rules pure. Separate UI, storage, ingestion and providers. Pin source versions. Reject cycles and missing references.
- Treat documents and model results as hostile data. Never log content or commit secrets. No raw HTML, automatic sharing, silent uploads or model tools. Mocks stay in tests.
- Externalize copy, use semantic controls, visible focus and equivalent list navigation. Check phone and keyboard flows including failures.
- Run type, lint, unit, integration and relevant browser checks. Review diffs for exposure and false claims. Record actual commands and limitations in docs/CODEX_EVIDENCE_PACK.md.
- Update inventory, roadmap and changelog. Commit cohesive changes with conventional prefixes. Done means integrated, accessible, source-checked, tested and demonstrable.
