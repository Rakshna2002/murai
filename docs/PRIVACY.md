# Proposed guest data inventory

Local AI for intake sends the visible, bounded instructions to the Ollama service after an explicit click. The model returns source line numbers. The browser saves selected draft labels through the existing opt-in journey storage. The raw paste is discarded after the intake dialog is dismissed.

PDF files and rendered scan images are processed in the browser. The app serves OCR code and English language data as static files. Only an excerpt explicitly selected for AI review goes to local Ollama. The local server fetches approved public URLs when you request an import and discards the response after delivery. Opt-in journey storage can include selected draft labels, page or line references, a fingerprint and official URL retrieval details.
Public templates ship with the app. Source input stays in browser memory until review ends. Save only selected structured fields and citations, preferences, progress, notes and blocker state for resume with consent. Anyone using that browser profile may see saved data until cleared or evicted. Provide per-journey and all-data removal. Session-only mode loses progress on close.

Card edits remain in memory until dismissed. Copy transfers preview text to the system clipboard, beyond app deletion. No analytics or external model calls. Hosting may record request metadata. Verify retention before launch. Future local inference must preview the selected excerpts sent to the local service. Review sync retention before enabling accounts.

## Local preview
Saving is opt-in. It includes template answers about document applicability, personal step labels, notes, checks and blocker categories until deletion or browser eviction. Avoid real sensitive information. Only the confirmed category persists from the blocker dialog. Optional local classification sends the visible description to the configured local Ollama service after an explicit click. External source links open the Ministry site. No app analytics.

Where accounts are configured, requesting a code sends the supplied email address to the managed authentication provider. The account copy is created only after the learner selects **Save device progress to account**. It holds verified template IDs and completion counts. Closing or reloading the tab ends the preview sign-in. **Erase account progress** clears the cloud copy. **Delete my account** also removes the sign-in. Use **Privacy & storage** to erase journeys saved on the device. [Account progress preview](ACCOUNT_PROGRESS.md)

Disability-related funding priority is a temporary search preference. Murai does not ask for a diagnosis or certification to use it. Following a scholarship saves its template ID in this browser. Anyone with access to the same browser profile can see follows. Unfollow an individual opportunity or use **Privacy & storage → Erase all data** to clear the list. Follows and priorities stay on this device.

## Optional scholarship checks

When a learner chooses to check a published condition, Murai saves the question’s scheme and version key and the yes/no answer in this browser’s IndexedDB. A skipped answer is removed. Murai does not ask for certificate numbers, exact income or medical details in these checks. The answers and alert settings stay outside account sync and AI requests. On a shared browser, use **Scholarship alerts → Clear saved eligibility answers** to clear the answers and turn off new-match alerts. **Privacy → Erase all data** also clears the local check record.
