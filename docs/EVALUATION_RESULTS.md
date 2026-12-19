# Local preview checks
Node 24, Windows, headless Edge. Synthetic inputs only.

- npm test passed 8 cases covering dependency validity, undo, conditional requirements, invalid saved state, intake, recovery scope, ambiguity and model output boundaries.
- npm run lint finished with 17 warnings (CSS cascade and reduced-motion overrides) and 12 style suggestions. No errors. npm run release passed strict typing and bundling with Lucide module directive warnings.
- npm run e2e passed. Widths 320, 390, 820 and 1366 had no workspace axe violations or horizontal overflow. Enter/Escape opened and closed resources. Guest storage, reload, recovery, card editing and preview, isolated clipboard stub, personal intake with hostile text, completion, erase and denied storage passed. Standalone smoke covered rendering and new journey dialog.
- Simulated unavailable local model passed with the Ollama route aborted. No live model benchmark, real clipboard guarantee, participant outcomes, full screen reader audit, other browser engine checks or independent institutional review.
- [Desktop](workspace.png) · [Phone](phone.png). Screens are practice data.

## Live local AI checks

- Ollama 0.40.22 and Qwen 2.5 0.5B ran on the local Windows machine. The 3B download failed with a connection error.
- Nine unit tests passed, including source selection validation. Lint reported zero errors.
- Edge used the real model for a missing-certificate report and a short application notice. The model returned a category and selected the application submission line. The reviewer could exclude and restore that line. The model initially categorized the missing certificate as a general prerequisite rather than a document issue. Murai now surfaces disagreement and retains the existing selection for review.
- This is a smoke test on two synthetic inputs. It leaves classification and extraction accuracy on representative materials unmeasured.

## PDF and official URL intake checks

- Thirteen unit tests passed. New cases cover the URL allowlist, IPv4 policy, plain-text HTML extraction and excerpt ordering and limits.
- Live Edge tests used real Ollama to import a synthetic PDF and extract an exact line from page 2. Poppler rendered the test page, and the line matched the draft.
- Live intake produced a source-linked Ollama draft from the Nagaland scholarship guide. The National Scholarship Portal OTR FAQ imported through its remote PDF URL and manual review. An unsupported URL and a cross-origin request were refused.
- The invalid PDF signature, image-only PDF, unavailable Ollama, manual line selection and standalone PDF runs passed. Axe reported no violations on the mobile PDF review dialog.
- Testing covered the fixtures, two official endpoints and Edge. A retrieval snapshot does not certify rule currency or extraction completeness.

## OCR intake checks

- Rendered and inspected an image-only English PDF fixture. Edge recognized its instruction, displayed the OCR warning, and saved the step with its OCR page reference. This passed both with manual selection and with live Qwen 2.5 in Ollama.
- A PDF with an unreadable image produced the expected error. Selectable-text intake, multi-excerpt order, live official HTML and PDF sources, and standalone text PDF intake passed.
- The 13 unit tests, lint error check and release build passed. OCR was evaluated on a clean raster fixture in Edge. Handwriting, other languages, and accuracy on degraded scans were outside this test.

## Verified English catalog

- Edge opened and completed both central scheme guides and the three state guides, checked their evidence link destinations and resumed the completed Kerala guide after reload. The mobile catalog showed no axe violations during the check.
- Fifteen unit tests passed, including versioned guide validation, dependency progress and scoped recovery. The release build and existing PDF, OCR and standalone checks passed.
- These tests use local progress only. The source review and limits are documented in [the source register](VERIFIED_JOURNEYS.md).

## Scholarship discovery

- All 18 unit tests passed. Added coverage for nursing aliases, technical diploma matching, explicit level changes, unsupported goals and valid journey IDs.
- Edge tested nursing results from both funding types, the private filter, the dated ECSS notice, and starting and resuming the HDFC journey. Axe found no violations in that results view. The release build and existing guest, PDF, OCR and standalone checks passed.
- The first search release covered four reviewed opportunities. Ranking and relevance on a wider catalog and real learner queries remain to be evaluated.

## Expanded scholarship availability

- All 20 unit tests passed. The rules were checked at the India-time deadline boundary and when rolling-intake evidence becomes stale.
- Edge verified the open-only filter on nursing and medicine queries. It recognized the listed ECSS closure, excluded the unconfirmed WSP–FFE window from open results, and started the Sitaram Jindal journey. The existing application and standalone checks passed.
- Application availability is based on [provider snapshots](VERIFIED_JOURNEYS.md) collected on 19 December 2026.

## Discovery validation on the 16-scholarship build

Five scripted goals reproduced missed or misclassified matches. B.A. LL.B., M.E. in electrical, B.A. in psychology, M.Sc. in biotech and D.Pharm now return their expected course group and level and include a relevant catalog route. Each test also checks that an incompatible listing is excluded.

At mobile width, Edge submitted the law search by keyboard, switched an already submitted physics search to doctoral study, recovered from an empty private-funding filter and returned focus to the funding control. Existing checks covered opening official evidence and starting and resuming a journey. The 32-test suite, lint, release builds and Edge suite passed.

The scripted tasks have no participant results. Use the session guide to measure relevance, understanding of statuses and whether learners can start and resume a journey independently. [Learner session guide](DISCOVERY_LEARNER_TEST.md)
