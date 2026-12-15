# Stage 1 · proposal
Owner supplied the product brief, approval boundary and no-paid-API constraint. Codex inspected the empty Windows directory, checked runtime availability, initialized Git and drafted scope, architecture, controls and milestones. Initial Git initialization was denied in the sandbox and succeeded with permission. Hardware query failed via CIM, Node reported 16 GiB system RAM. Model variant and reasoning setting unverified.

[Scope and source case](RELEASE_SCOPE.md) · [Inventory](FEATURE_INVENTORY.md) · [Architecture](ARCHITECTURE.md) · [Risks](THREAT_MODEL.md) · [Tracker](ROADMAP.md)

Static guest delivery reduces initial data collection and delays sync. Owner review pending. No application, user study, benchmark, deployment or workflow validation yet.

For each subsequent commit record task, human decisions, verifiable model settings, alternatives, generated changes, review, failures, fixes and remaining risks. Link sanitized test logs, screenshots and release smoke evidence by commit. Separate simulated cases from participant observations.

## Guest workspace implementation
Owner requested the full design and implementation workflow. Codex used public guidance excerpts from UI UX Pro Max, Frontend Design, Emil Design Engineering and Impeccable. These packages were absent locally. Playwright Edge and axe supplied rendered validation. See [design](../DESIGN.md) and [test evidence](EVALUATION_RESULTS.md).

The initial npm command picked up parent packages. A project-local manifest and lockfile isolated dependencies. The first build lacked CSS. After styling and inspection, the desktop landscape seam was softened, guest saving surfaced and a mobile map shortcut added. Axe caught a guest accessible-name mismatch on rerun. Removing the stale label restored agreement. Tests now fail on detected violations. Browser launch needed permission outside the sandbox. No fabricated model or effort selection. No human signoff on the workflow or production deployment.
