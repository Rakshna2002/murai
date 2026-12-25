# Local preview

Refined the hackathon workspace with clearer first actions and a shorter mobile journey banner. Long dialogs keep their title and Close button visible. Guest journeys stay usable when device storage fails to open. The local official URL endpoint now returns a safe validation error for malformed JSON.

Added GitHub validation for all pull requests, covering lint, tests and the build.

Added self-serve deletion for configured accounts. The server verifies the caller and removes the sign-in and cloud progress. Device journeys remain available. Verified sign-in, restore and account isolation through deletion in staging.

The scholarship updater now counts partial source evidence separately and lists missing application notices for manual review.

Added the Rajasthan SC higher-study route with its published student window and two Telangana pre-matric routes with separate school and eligibility checks.

Improved monitoring for school scholarship sources with a longer NMMSS timeout, diagnostics, and official alternatives for Tamil Nadu and Rajasthan. Corrected the Rajasthan SC guideline citation.

Added school funding search by class and domicile and official return-to-study routes with funding search. Added optional, source-linked eligibility checks kept on the device and opt-in in-app alerts for newly opened matches alongside scholarship follows. The updater now watches official sources for the first school and returning learner routes.

Added optional disability-funding priority, local scholarship follows, and in-app alerts for applications confirmed open by reviewed evidence.

Added optional email-code sign-in and explicit transfer of verified journey progress between devices for configured Supabase web previews. Added revision checks, account progress erasure, and device restore previews.

Improved recognition of course abbreviations and subject names. Study-level changes refresh existing results, and learners can clear funding and availability filters when the filtered list is empty.

Expanded search to sixteen scholarships with NEC Merit, Maharashtra's DTE fee scholarship and Tata Capital Pankh. Added a Doctoral study level and show a published deadline separately when the provider's current intake still needs checking.

Added English search and journeys for ICAR National Talent Scholarship, DEPwD Post Matric Scholarship and the Azim Premji Scholarship. The thirteen opportunities include seven government and six private listings.

Scholarship updater review reports now show before-and-after dates, named NSP listing changes and reasons for manual review.

Added scheduled scholarship source checks that propose reviewed status updates through a GitHub pull request.

Expanded English discovery to ten scholarships across government and private providers. Added dated availability labels, status sources and an open-only filter.

Added English scholarship discovery from a career or study goal, with government and private results, provider references, and a direct path to start a journey.

Added five source-checked English journeys for central scholarship schemes and state portals in Nagaland, Odisha and Kerala.

Added local English OCR for scanned PDF pages in the web app. Recognized text flows into manual review or the existing Ollama draft workflow, with OCR-labeled page references.

Learners can now combine reviewed steps from multiple PDF pages or official source sections into one journey, with source references and ordering preserved.

Added browser-based PDF import, an allowlisted official URL importer on the local server, and excerpt review with Ollama or manual line selection. Saved drafts retain page or source references and a fingerprint.

Added optional Ollama selection of source lines from pasted instructions. Learners can edit and exclude selected lines before starting a journey. Numbered intake and keyword classification continue to work without a model.
Added the illustrated journey workspace, archived scholarship practice, personal numbered intake, conditional tasks, dependency checks, undo, blocker review, Stuck Cards, notes and opt-in IndexedDB storage. Added local classifier integration and standalone packaging. See docs/EVALUATION_RESULTS.md for verification limits.
