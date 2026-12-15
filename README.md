# Murai
A guest-first process navigator for learners who need to understand a dependency, recover from a blocker or ask a mentor for help.

![Practice workspace](docs/workspace.png)

## Run
Use Node 24 and npm. Run npm ci, npm run release, then open Murai.html in Edge. For development use npm run dev. Deploy dist to static HTTPS hosting at the site root. No account, model, external fonts or keys required. File URL storage and clipboard behavior depend on the browser. Prefer localhost for reliable origin storage.

## Try it
1. The archived PM-USP practice journey begins with two example steps complete. Open Guest and choose device saving if you want progress after reload.
2. Select I’m stuck, describe a missing certificate, confirm the category and inspect the source. Preview a Stuck Card and check it for sensitive content before copying.
3. Clear the blocker, check the documents and answer the conditional questions. Mark complete, reload and reopen a predecessor to see dependent progress change.
4. Select New journey and paste numbered instructions such as the following.

        1. Check programme dates
        2. Request an academic reference
        3. Review the application

Review skipped lines. Personal steps have no official verification. Guest → Erase all data removes stored journeys. Shared profiles expose notes and answers. Do not enter identifiers. No syncing or multi-tab conflict resolution.

## Local classifier
For a local installation running Ollama on 127.0.0.1 port 11434, set VITE_OLLAMA_MODEL in .env.local to an exact installed model tag and restart npm run dev. Use localhost or 127.0.0.1. In Get unstuck choose Suggest with local AI to send the displayed description. Check local service origin permissions if unavailable. No automatic transmission. Suggestions require confirmation. Hosted and standalone builds use keywords. Live inference remains unverified.

## Verify
Run npm test, npm run lint, npm run release and npm run e2e. The last command requires Microsoft Edge, port 4188 and the built files. For the simulated outage set VITE_OLLAMA_MODEL=test-unavailable during both release and e2e, then rebuild without it.

React, TypeScript, Vite and Zod implement the workspace. See [architecture](docs/ARCHITECTURE.md), [limits](docs/FEATURE_INVENTORY.md), [privacy](docs/PRIVACY.md) and [Codex evidence](docs/CODEX_EVIDENCE_PACK.md). This local preview is not a public hackathon submission.
