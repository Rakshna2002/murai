# Stage 1 · proposal
Owner supplied the product brief, approval boundary and no-paid-API constraint. Codex inspected the empty Windows directory, checked runtime availability, initialized Git and drafted scope, architecture, controls and milestones. Initial Git initialization was denied in the sandbox and succeeded with permission. Hardware query failed via CIM, Node reported 16 GiB system RAM. Model variant and reasoning setting unverified.

[Scope and source case](RELEASE_SCOPE.md) · [Inventory](FEATURE_INVENTORY.md) · [Architecture](ARCHITECTURE.md) · [Risks](THREAT_MODEL.md) · [Tracker](ROADMAP.md)

Static guest delivery reduces initial data collection and delays sync. Owner review pending. No application, user study, benchmark, deployment or workflow validation yet.

For each subsequent commit record task, human decisions, verifiable model settings, alternatives, generated changes, review, failures, fixes and remaining risks. Link sanitized test logs, screenshots and release smoke evidence by commit. Separate simulated cases from participant observations.

## Guest workspace implementation
Owner requested the full design and implementation workflow. Codex used public guidance excerpts from UI UX Pro Max, Frontend Design, Emil Design Engineering and Impeccable. These packages were absent locally. Playwright Edge and axe supplied rendered validation. See [design](../DESIGN.md) and [test evidence](EVALUATION_RESULTS.md).

The initial npm command picked up parent packages. A project-local manifest and lockfile isolated dependencies. The first build lacked CSS. After styling and inspection, the desktop landscape seam was softened, guest saving surfaced and a mobile map shortcut added. Axe caught a guest accessible-name mismatch on rerun. Removing the stale label restored agreement. Tests now fail on detected violations. Browser launch needed permission outside the sandbox. No fabricated model or effort selection. No human signoff on the workflow or production deployment.

## Local AI intake and recovery

Codex connected the guest app to the installed local Ollama service and added source-line selection from pasted instructions. Model output is limited to validated references. Learners can edit or exclude draft steps before saving. Model suggestions cannot authorize recovery paths. The attempted 3B download failed during transfer, so the live check used the 0.5B model. A live misclassification prompted a disagreement notice that retains the user's selection. See [test evidence](EVALUATION_RESULTS.md) for the tested cases and limits.

## PDF and official URL intake

Used the PDF skill workflow to render the test fixture and inspect the page reference. Added browser-worker text extraction, an allowlist, pinned public DNS resolution, source fingerprints and excerpt review. npm audit identified an affected PDF.js release and transitive selector packages in Cheerio. Updated to PDF.js 6 and used parse5. The install audit reported zero known vulnerabilities. The archived Ministry FAQ returned 404 from the host, so the new catalog excludes it. See [test evidence](EVALUATION_RESULTS.md) for live Ollama results.

Multi-excerpt review keeps each approved selection in memory, then combines selections by source order. The Edge regression test keeps page 2 first, adds page 1, checks that the journey starts on page 1, and advances to the referenced step from page 2. Both manual and live Ollama review passed, along with the official HTML and PDF URL checks, 13 unit tests, lint error check, release build and standalone browser check.

OCR uses the PDF skill's rendered-page check on a synthetic image-only English fixture. The browser verifies the recovered line and page reference both with manual review and with real Qwen 2.5 in Ollama. npm reported zero known vulnerabilities after installing the local Tesseract packages. The single-file release keeps text PDF support and the web build serves the OCR runtime and language assets on demand.

The nationwide English catalog adds two central scheme guides and three state portal guides. Official sources were retrieved, fingerprinted and checked against the step descriptions. The date and source references are visible in the app. Edge completed all five guides at mobile width, checked the official evidence links, ran axe on the catalog and resumed the Kerala journey after reload. The 15 unit tests, lint error check, release build and standalone browser checks passed. See [sources and verification scope](VERIFIED_JOURNEYS.md).

The English core now includes goal-based scholarship discovery. The reviewed index reuses both central guides and adds pinned provider records for HDFC Bank Parivartan ECSS and Reliance Foundation undergraduate funding. Edge tested an unsupported search, then a nursing goal, private funding filter and a saved HDFC journey through reload. The HDFC result reflects the published past deadline. The catalog uses local matching. Provider sources and review scope are in [the source register](VERIFIED_JOURNEYS.md).

The availability release expanded coverage with NSP, UGC, Sitaram Jindal Foundation, FFE and Reliance Foundation sources. Review recorded explicit student application dates and rolling-intake evidence separately from scheme instructions. Unit checks cover India midnight and stale status. Edge checked open-only filtering, a closed listing, a provider-confirmation listing and a new rolling-intake journey. See [the source register](VERIFIED_JOURNEYS.md).

The scheduled updater separates status evidence from source observations. Local tests exercised changed windows, source failure, conflicting rows and repeat runs. A live dry run retrieved nine of twelve source endpoints and recorded three as unavailable without replacing their evidence. Twenty-four tests and the existing Edge regression suite passed. The [runbook](SCHOLARSHIP_UPDATER.md) covers the proposed-review workflow and manual fallback.

The review report now names the affected scholarships, puts prior and proposed dates next to each other, and separates changes to source listings from manual checks. A synthetic NSP fixture verified that an added listing, a missing listing, a changed deadline and an unavailable source were reported correctly. All 25 tests and the production build passed. A read-only run on the saved provider snapshots reported two unavailable sources and made no catalog changes.

PR #3 merged before the [manual GitHub run](https://github.com/Rakshna2002/murai/actions/runs/50471048360). Both jobs succeeded. The report showed 10 of 12 sources checked, no proposed changes and two unavailable providers under **Manual checks**. The updater opened no review PR.

The catalog expansion added thirteen total search results, including three new source-checked journeys. `node scripts/scholarship-updater.mjs --fixtures .tmp/source-review` read 12 of 15 saved source snapshots and proposed zero changes after the new ICAR and DEPwD observations were recorded. The Azim Premji Foundation's rendered notice was reviewed separately because the direct request returned 403. The existing evidence freshness limit applies to its January opening.

`npm.cmd test` passed all 26 tests, `npm.cmd run lint -- --diagnostic-level=error` passed, and `npm.cmd run release` built both outputs. `npm.cmd run e2e` passed in Edge, including the new agriculture route, ICAR's paperwork status and exclusion from the open-applications filter, and the upcoming Azim Premji result. The existing guest viewport, axe, PDF and standalone checks also passed. Vite reported existing dependency-directive and standalone bundle-size warnings.

PR #4 merged before the [manual GitHub run on main](https://github.com/Rakshna2002/murai/actions/runs/50527017072). Both jobs passed. GitHub checked 11 of 15 registered sources and flagged four for manual review. [Updater PR #5](https://github.com/Rakshna2002/murai/pull/5) contains only two changed source fingerprints for UGC and Reliance Foundation, with no availability edits.

The next catalog batch added NEC Merit, Maharashtra's DTE fee scholarship and Tata Capital Pankh. The NEC qualification table was checked against the rendered official PDF. Sixteen pinned journeys pass storage validation. NEC fresh intake and the MahaDBT 2.0 window require provider confirmation. The Pankh partner deadline is visible with provider confirmation status. A repeated `node scripts/scholarship-updater.mjs --fixtures .tmp/coverage-fixtures` checked 15 of 18 saved sources, including the three additions, with zero changed sources and zero proposed availability changes after recording the new baselines. Three old snapshots remained unavailable to the checker.

`npm.cmd test` passed all 27 tests, `npm.cmd run lint -- --diagnostic-level=error` passed, and `npm.cmd run release` built the web and standalone outputs with the existing Vite warnings. `npm.cmd run e2e` passed in Edge with four viewport widths, axe checks and the technical diploma discovery flow into the Maharashtra journey. Learner testing remains open.

For discovery validation, `npm.cmd test -- src/scholarship-discovery.test.ts` first reproduced five course wording failures on the catalog branch. After the matching changes, all five passed alongside the existing tests. `npm.cmd test` passed 32 tests, `npm.cmd run lint -- --diagnostic-level=error` passed, and `npm.cmd run release` built the web and standalone versions with the existing Vite warnings. `npm.cmd run e2e` passed in Edge, including keyboard submission of the integrated-law goal, study-level changes, filter recovery with focus restoration, provider links and saved journey resume. These cases are scripted. Moderated student sessions are pending. [Learner session guide](DISCOVERY_LEARNER_TEST.md)
