# Proposed architecture
One strict TypeScript project with React, Vite, CSS tokens, Zod, Vitest, Playwright and axe. Static HTTPS distribution avoids operating a backend for guest journeys. Cross-device use requires R2.

```mermaid
flowchart LR
  Host[Static host] --> UI[Browser UI]
  Templates[Reviewed definitions] --> Validate
  Paste --> Draft --> Validate
  Validate --> Engine[Pure journey rules]
  UI --> Engine
  Engine --> Map[Map and list]
  Engine --> Recovery --> Preview[Editable card preview]
  Preview --> Copy[Explicit copy]
  Engine <--> Store[IndexedDB]
  Draft -. local opt-in .-> Adapter[Local server] --> Ollama
  Ollama --> Suggestions --> Validate
  UI -. future login .-> Auth[Managed auth] --> API[Same-origin server]
  API --> DB[Postgres with ownership policies]
```

Definition ID plus immutable version pins sources, steps, conditions and recovery rules. Journey ID indexes version, revision, answers, completions, questions, notes and blocker history. Recompute derived progress. Validate reads, migrate transactionally and never silently rebase.

Local AI proposes references only. Check availability, bound context and loading time, allow cancellation, validate excerpts and conditions and require confirmation. Reject contradictions and unsupported facts. Select a small configurable model by measured memory, latency and accuracy. Hosted build never probes visitor localhost.

Use a warm paper surface, ink typography, teal path and labeled amber interruptions. Start, journeys and privacy form primary navigation. Selecting a blocked step traces the unmet dependency and opens its evidence beside the map. On phones use a vertical trail and full-screen detail with preserved focus. Keep a keyboard-first list at every size.

## Preview implementation
The local-only adapter calls a fixed loopback endpoint directly from the local browser after explicit action. No hosted backend yet. IndexedDB holds one validated version-1 library snapshot. There is no migration across future versions yet. The graph requires topological order. Numbered intake creates linear edges. Conditional document tasks are configured for the practice template only.

Local intake sends a bounded, numbered snapshot of the paste. The model returns line numbers only. The adapter rejects unusable or repeated references, copies the exact source text, and preserves source order. The intake dialog lets the learner edit or exclude lines. Each resulting step depends on the preceding selected step. Model selection does not infer dependencies, certify requirements or create recovery rules.

PDF.js extracts selectable text in a dedicated browser worker. The worker is loaded on demand in the web build and embedded in the standalone release. Murai terminates the worker on completion, cancellation or timeout. Imported text is split into excerpts with page or section labels. Only the chosen excerpt goes to Ollama. Manual review uses the same draft editor.

In the web build, pages without selectable text are rasterized one at a time and sent to a local Tesseract worker. The OCR engine and English language data are served with the app and loaded on demand. OCR processes up to 10 scanned pages per import within the existing file and page limits. The resulting excerpts carry an OCR page label and go through the same review. The standalone build retains text extraction.

The draft editor holds selections per excerpt during intake. When the learner starts a journey, it assembles the approved selections in source order within the existing 30-step graph limit. Source references are retained and linear dependencies are rebuilt across excerpt boundaries.

The local Vite server supports two exact official URLs. It strips markup from HTML and passes PDF bytes to the browser worker. It preserves the canonical URL, retrieval time and SHA-256 of the fetched bytes. Network requests use HTTPS, reject redirects and connect only to the public IPv4 address validated during DNS lookup. Static deployments continue to support local PDF parsing and pasted text.

English catalog definitions have versioned IDs, jurisdiction, authority, official reference links and a recorded source fingerprint. Starting from the catalog creates a deterministic journey. The library verifies saved catalog steps against the pinned definition. Preserve older definitions when introducing new source revisions so saved journeys can still resume.

Scholarship discovery recognizes English course aliases and study levels in the browser. It matches a reviewed index that maps each opportunity to a pinned journey. Filters narrow the result by funding type. Search text stays in browser state. A course match leaves the provider’s eligibility decision and application status open.

Application status uses a separate reviewed snapshot with source links, local calendar dates or a rolling-intake statement. Status compares dates in India time and expires unrefreshed open or upcoming claims after 14 days. The open-only filter excludes closed and unconfirmed windows.

Disability-related funding priority reorders existing course matches through reviewed catalog metadata. The preference stays in search-session memory. Explicit follows store only verified template IDs in IndexedDB, separately from journey progress. In-app alerts derive the status from the current build’s reviewed evidence when Murai is open. Account progress transfer leaves follows on the device.

School routes use class and domicile to narrow the national and reviewed state catalog. Returning learner guidance is rendered separately from funding eligibility. Program checks are defined with a source and a version. Matching uses only explicit yes/no answers and treats missing answers as unknown. Selection quotas and preferences are explanatory and do not become required checks. IndexedDB stores only versioned check keys, yes/no values, and an alert preference in a separate record. These records are absent from journey, account and model payloads. New-match alerts require opt-in, an eligible reviewed rule set, all required answers, and an application that opened within the last 14 calendar days with a current, verified window.

The GitHub Actions updater retrieves public sources from a fixed registry. It proposes reviewed status JSON updates for exact NSP listings and confirmed rolling intake. It separately records observed changes to source fingerprints and scheme listings. No source change affects the student-facing catalog until its pull request is reviewed and merged.

Configured account previews use the Supabase browser SDK over HTTPS with a publishable key and in-memory email-code sessions. Postgres grants owners read access through row-level security. A revision-checked function reads the owner from `auth.uid()` and atomically writes a bounded snapshot or clears its progress. The app projects verified template IDs and completed prefix lengths from the existing journey model. Restoration rebuilds and validates progress against pinned templates, leaves private device fields intact, and requires explicit confirmation.

The account deletion Edge Function verifies the caller with Supabase Auth. It uses the authenticated identity returned by Auth as the sole deletion target, and keeps the elevated key on the server. The existing foreign key cascades account deletion to cloud progress. The browser clears the current session after a confirmed deletion and preserves the local library.
