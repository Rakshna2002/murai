# Murai
A guest-first process navigator for learners across India who need to understand a requirement, recover from a blocker or ask a mentor for help. The first release is English-only. Verified guidance covers the processes and jurisdictions listed in the app.

![Practice workspace](docs/workspace.png)

## Run
Open the [English guest demo](https://rakshna2002.github.io/murai/). It opens in guest mode and needs no account or local model. The [offline backup](https://rakshna2002.github.io/murai/Murai.html) supports selectable-text PDFs. File URL storage and clipboard behavior depend on the browser.

For local development, use Node 24 and run `npm ci` and `npm run dev`. Run `npm run release` to build the local web app and offline HTML. The **Publish guest demo** workflow publishes the HTTPS version from `main`.

## Try it
Choose **Find scholarships** and type an English goal such as “I want to study BSc Nursing.” Search compares the course and study level with Murai’s reviewed government and private listings. Check the provider’s current criteria and intake dates, then start or resume the matching application journey.

Use **Open applications only** to find opportunities with a current published application window or a provider-confirmed rolling intake. Results flag residence requirements where they apply, and distinguish application windows from renewal dates and award paperwork. [Source register](docs/VERIFIED_JOURNEYS.md)

For the judge walkthrough, start with nursing or choose **School funding** and select Telangana. Use **Return to study** to explore the official next step after a break. Start a journey, inspect the evidence and try **I’m stuck** to see recovery guidance and preview a Stuck Card. If you want to demonstrate resume, enable device saving and reload.

See [the scholarship updater runbook](docs/SCHOLARSHIP_UPDATER.md) for scheduled source checks and reviewing proposed catalog changes.

To start a source-checked guide, choose **New journey → Browse verified journeys**. The English catalog covers PM-USP CSSS, AICTE Swanath, Nagaland’s Common Scholarship Portal, Odisha’s State Scholarship Portal, and Kerala e-grantz. Each guide links to the official source and shows when it was checked. Use the portal for current dates and eligibility.

1. The archived PM-USP practice journey begins with two example steps complete. Open Guest and choose device saving if you want progress after reload.
2. Select I’m stuck, describe a missing certificate, confirm the category and inspect the source. Preview a Stuck Card and check it for sensitive content before copying.
3. Clear the blocker, check the documents and answer the conditional questions. Mark complete, reload and reopen a predecessor to see dependent progress change.
4. Select New journey and paste numbered instructions such as the following.

        1. Check programme dates
        2. Request an academic reference
        3. Review the application

Review skipped lines. Personal steps have no official verification. Guest → Erase all data removes stored journeys. Shared profiles expose notes and answers. Do not enter identifiers. No syncing or multi-tab conflict resolution.

## Local AI

1. Start Ollama locally and download a local model with `ollama pull qwen2.5:0.5b`.
2. Set `VITE_OLLAMA_MODEL=qwen2.5:0.5b` in `.env.local-ai`. Use the exact installed tag.
3. Run `npm run dev:ai` and open the loopback URL printed by Vite.

In **New journey**, use **Find steps with local AI** to select action lines from pasted instructions. Review, edit or exclude each line before starting. Murai preserves the source order and creates a personal draft. Check conditions, deadlines and requirements with the issuer. In **Get unstuck**, use **Suggest with local AI** to suggest a blocker category, then confirm the category to see rule-based guidance.

Only the text shown for the selected operation goes to the loopback service after a click. Avoid entering sensitive data. If the model is unavailable, use numbered instructions or the keyword classifier. The default hosted and standalone builds work with those rules.

## Import source material

Open **New journey** and choose a source type.

- **PDF document** reads selectable text and recognizes English text on up to 10 image-only pages in the web build. Use a PDF up to 8 MB and 25 pages. Review excerpts labeled **OCR** against the original before saving steps. The single-file build supports selectable text. Password-protected PDFs are unsupported.
- **Official URL** uses the local Murai server. It accepts the listed Nagaland scholarship guide and National Scholarship Portal OTR FAQ. Use pasted instructions or download a public PDF for other sources. Static hosting and the standalone file omit official URL fetching.
- Pick an excerpt and choose **Find steps with local AI** or **Choose lines manually**. Use **Keep steps and review another excerpt** to collect steps from more pages or sections. Murai combines up to 30 steps in source order and retains their references. Review the full source for conditions or requirements that the draft may miss. Only the approved draft is stored if you enable device saving.

## Verify
Run npm test, npm run lint, npm run release and npm run e2e. The last command requires Microsoft Edge, port 4188 and the built files. For the simulated outage set VITE_OLLAMA_MODEL=test-unavailable during both release and e2e, then rebuild without it.

React, TypeScript, Vite and Zod implement the workspace. See [architecture](docs/ARCHITECTURE.md), [limits](docs/FEATURE_INVENTORY.md), [privacy](docs/PRIVACY.md) and [Codex evidence](docs/CODEX_EVIDENCE_PACK.md).
