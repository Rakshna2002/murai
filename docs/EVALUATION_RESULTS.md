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
- Testing covered the fixtures, two official endpoints and Edge. Scans need prior OCR. A retrieval snapshot does not certify rule currency or extraction completeness.
