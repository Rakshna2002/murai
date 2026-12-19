# Intended product
Preview status: P0 rows have partial implementations except localization which has only initial copy separation. Scholarship is archived practice, decisions cover conditional documents, recovery is limited to selected FAQ cases, and delivery is local. P1 local classification has a tested outage fallback only. Remaining P1 and P2 features are proposed. No row has full release signoff. See EVALUATION_RESULTS.md. Priorities and phases apply by section. Completion requires the named passing test artifact, reviewed diff, documentation and accessible demonstration for visible changes.

## P0 · R1 first release
Feature and problem | User acceptance | Implementation and dependencies | Safeguard | Test evidence
---|---|---|---|---
Onboarding, unfamiliar process | Guest starts with instructions or template and sees limits | Landing and intake routes on UI shell | No trackers or registration | First visit recording
Scholarship discovery, unknown options | English course or career search returns relevant government and private listings, application status and a path to a saved journey | Sixteen reviewed opportunities, course aliases, diploma through doctoral study levels, funding and open-only filters with a clear action | Cite dated status evidence, identify residence restrictions and expire stale open claims | Sample learner goals, keyboard filter recovery, saved journey trace and [pending learner sessions](DISCOVERY_LEARNER_TEST.md)
Scholarship, scattered guidance | Inspect dated official process and passages | Reviewed manifest with section IDs | Flag stale cycles | Source audit
Scholarship maintenance, stale or conflicting dates | Review proposed dates and listing changes with official links | Daily checks and review PR report | Separate unavailable or ambiguous evidence from usable changes | Source-diff and report fixtures
Paste, unstructured instructions | Numbered text yields editable draft with line references and gap warnings | Bounded parser and confirmation | Plain text, always unverified | Valid, incomplete and hostile fixture diffs
Overview, hidden requirements | Inspect purpose, audience, prerequisites, documents, eligibility, explicit deadlines, sequence, branches and unknowns | Typed fields and source spans | Never infer dates | Golden field comparison
Process model, inconsistent rules | Invalid maps fail clearly | Versioned stages, steps, evidence, completion rules and dependencies | Reject cycles, missing references and conflicts | Schema rejection suite
Decisions, conditional requirements | Answers reveal applicable steps, unknowns stay open | Three-valued predicates on graph | No binding eligibility verdict | Truth tables and answer changes
Map, hidden dependencies | Select current, done, pending, blocked and alternate routes and see predecessors and recovery | Graph projection and equivalent list | Text labels independent of color | Keyboard and screen reader walkthrough
Navigation, unclear next action | Set position, inspect why and sources, complete or undo and recalculate progress | Pure transitions on pinned version | Recheck affected dependents | Transition traces
Diagnosis, unclear blocker | Describe or select prerequisite, eligibility, document, portal, deadline, delay, ambiguity, unsupported or irreversible issue | Phrase suggestions plus confirmation and step context | Ask on conflicts | Labeled confusion matrix
Recovery, unsafe guesses | See option, reason, limits, source, certainty, authority and next action or explicit absence | Reviewed rules for alternatives, corrections, document requests, contacts, permitted appeals, waits, technical escalation and other processes | Enforce exclusions, no invented workaround | Positive and forbidden route fixtures
Resume, lost work | Restore selection, progress, blockers, notes, questions, recovery and references or clear them | IndexedDB revisions, migrations and preferences | Shared-device warning and volatile mode | Reload, storage denial and erase traces
Stuck Card, hard to ask for help | Edit goal, step, issue, attempts, uncertainty, sources, request and optional context, preview and copy for mentor without login | Allowlisted fields and explicit copy | Exclude identifiers, private notes and raw documents, warn on sensitive edits | Leakage fixtures and clipboard review
Fallback, model outage | Finish guest journey with model disabled and visible status | Typed provider contract and deterministic implementation | No simulated answers | No-model browser trace
Responsive UX, inaccessible routes | Phone navigation, tablet and desktop layouts cover empty, loading, error and success states | Tokens, semantic forms, focus and live feedback | Contrast, reduced motion and touch targets | axe and manual viewport review
English foundations, future expansion | English UI supports Unicode and locale formatting independently of source language | Separate UI copy and source content | Preserve original dates and text | Unicode rendering samples
Delivery, difficult judging | Clean checkout builds and guest demo runs | Lockfile, CI, smoke check and walkthrough | Scan assets, headers and dependencies | Install log, screenshots and release reference

## P1 · R2 expanded core
Feature and problem | User acceptance | Implementation and dependencies | Safeguard | Test evidence
---|---|---|---|---
PDF, hard to copy | Page-linked review from selectable text or English scans | PDF.js and on-demand Tesseract workers feed manual or Ollama review | Signature, byte, page, raster size and time limits | Edge checked invalid input, unreadable pages, scanned text, and page references
Official URL, manual entry | Approved page yields dated preview or refusal | Local server and exact allowlist for two endpoints | HTTPS, pinned public destination, no redirects or credentials, bounded body and time | Live HTML and PDF sources, destination validation and origin refusal
Ollama, nuanced language | Opt into extraction, explanation, blocker and diagnosis suggestions and interpretation of listed options. Preview covers blocker categories and source-line selection for pasted text. | Loopback adapter and installed model | Validate schema, quotes and IDs | Live scorecard and malformed output tests
Accounts, device loss | Optional login, settings, recovery, logout and deletion | Opt-in Supabase email-code preview with in-tab sessions, progress erasure and self-serve deletion when its Edge Function is deployed | Public browser key, owner-scoped reads, revision-checked writes and server-verified deletion of the caller | Embedded PostgreSQL two-user isolation, deletion handler and browser provider fixture
Guest conversion, duplicate progress | Preview import, resolve conflicts and resume elsewhere | Manual account copy for verified journey IDs and completed step counts, with device restore preview | Explicit save and apply, local blocker checks, stale-write rejection | Two-browser copy, stale revision, erasure and repeat-restore tests
Breadth, narrow examples | Navigate source-checked central and state scholarship guides | Versioned data templates for two central schemes and three states | Step references, review date, and portal links | Five journey browser trace. Additional process domains and independent review remain open.

## P2 · R3 expansion
Feature and problem | User acceptance | Implementation and dependencies | Safeguard | Test evidence
---|---|---|---|---
Mentor links, changing consent | Share redacted snapshot, expire or revoke | Server permissions and accounts | Recipient checks, no indexed content or logged tokens | Denied, expired and revoked access suite
Indian language support, language barriers | After the core product is complete, add reviewed UI translations and separately evaluated source interpretation and OCR | Prioritize languages by learner needs and reviewer availability | Flag untranslated sources | Fluent speaker review and per-language benchmarks
More domains, limited coverage | Add schemes, certifications, aid and institutional processes individually | Editorial refresh workflow | Withdraw obsolete advice | Per-domain audit
Other providers, portability | Swap adapter without rule changes | Provider contract and privacy review | Consent before external transfer | Parity and data-flow audit
