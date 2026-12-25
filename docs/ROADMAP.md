# Original release milestones
- Pending R1a — audit official rules, create two contrasting status fixtures and synthetic non-scholarship graph, prove schema, transition and recovery invariants.
- Pending R1b — deliver guest template to map to recovery to reload. Test blocked storage, changed answers and stale versions.
- Pending R1c — add paste review and card preview, test hostile input, deletion and accidental disclosure.
- Pending R1d — lint, types, unit, integration, browser, manual accessibility and source review. Package runnable build, publish static HTTPS demo after access and public metadata review. Record screenshots, demo script, backup walkthrough, smoke results and limitations.
- Pending R2 — PDF needs isolation, URLs need restricted server egress, Ollama needs hardware and grounding benchmarks, accounts and migration need a managed service and authorization tests. Additional real templates require source review. Deliver separately against inventory gates to contain risk.
- Pending R3 — link sharing depends on revocation and abuse controls. Add Indian languages after the core product is complete, with qualified reviewers for each language. Other providers need privacy and cost review. See inventory for completion tests.

## Current checkpoint
The target audience is learners across India. Build the core in English and expand verified central and state coverage as sources are reviewed.

The local preview has automated engine and guest browser coverage. The scholarship audit, remaining release gates and public hosting are open. Live smoke tests cover local classification and intake with Ollama.

The source and commit history are now on GitHub. The web preview supports pasted text, PDFs with selectable text or English scans, and two official URLs. Learners can combine reviewed steps from multiple excerpts in one journey. The English catalog adds PM-USP CSSS, AICTE Swanath and state portal guides for Nagaland, Odisha and Kerala. Broader coverage, model evaluation on varied documents, multilingual OCR and account sync remain open.

Scholarship discovery is part of the English core. The search catalog has nine government and seven private opportunities, including Northeast and Maharashtra routes, with linked journeys and reviewed availability. The GitHub Actions updater proposes availability changes with before-and-after evidence and identifies listings that need manual review. Evaluate match quality and journey usefulness with learners before launch.

Discovery validation now includes sample learner goals, keyboard search and recovery from filters that hide every match. Moderated sessions with students are pending. [Learner session guide](DISCOVERY_LEARNER_TEST.md)

Discovery now has school and return-to-study routes, with national sources and an initial school route in Tamil Nadu, Kerala, Rajasthan and Uttar Pradesh. Optional scheme checks and both alert types run on the device. Next, extend the state and union territory catalog, confirm dated student windows for state routes, add complete current-cycle checks for more funding match alerts and evaluate the wording with learners.

The updater reports individual school-source checks and distinguishes primary sources from official alternatives. Rajasthan SJE orders still require manual review when its notice index is unavailable.

Rajasthan’s 2026–27 higher-study route now has a reviewed student application window separate from school funding. Telangana school discovery covers both components of the pre-matric order. Confirm current Telangana intake dates before showing an open window.

The account phase has an opt-in preview of email-code sign-in, private progress copying and restore. The hosted staging check passed for sign-in, restore, isolation and self-serve deletion with two disposable accounts. Review the identity-deletion PR and verify the production configuration before enabling accounts for learners. [Account setup and verification](ACCOUNT_PROGRESS.md) · [Account deletion PR](https://github.com/Rakshna2002/murai/pull/9)

## English guest pilot

Hackathon priority is the guest search-to-journey walkthrough, including source review, blocker recovery and the offline backup. Focus review on anything that prevents judges or invited learners from completing that walkthrough. Schedule additional catalog batches, production accounts and localization separately.

The goal is a shareable preview that covers search, evidence, an application journey and returning to study. Aim for three or four focused working days if hosting access and learner sessions are available. Broader release gates still apply to a public production launch.

| Priority | Work | Done when |
| --- | --- | --- |
| Day 1 · Horizontal | Review and integrate source reliability and regional catalog changes. Run the updater from `main` and inspect partial sources and the outstanding catalog review. | Maintainer reviews the PR. Automation reports which sources were reached and what still needs manual review. |
| Day 2 · Vertical | Walk through a college funding match, both a school funding route and a return-to-study route. Review the source, deadline and all next actions for each. | Each flow works at phone width with keyboard navigation and a reload after saving. A hosting preview and standalone backup build from the same revision. |
| Day 3 · Vertical | Run three to five short learner sessions and fix blockers in search, deadline comprehension and journey recovery. | Session notes record what participants could do independently. Any unresolved issue is recorded with its scope. [Session guide](DISCOVERY_LEARNER_TEST.md) |
| Day 4 · Horizontal | Repeat release checks after fixes and prepare the guest preview link, evidence and demo handoff. | The preview passes an HTTPS guest smoke test, source audit and phone accessibility walkthrough. |

After the pilot, prioritize account deletion review and production configuration before enabling accounts for learners. Expand verified state and private funding by course and class in reviewed batches. Localization, cross-device alerts and additional process domains are later work.

Every pull request runs lint, tests and the build on GitHub. Live account tests still use the isolated staging project.
