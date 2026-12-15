# Proposed guest data inventory

Local AI for intake sends the visible, bounded instructions to the Ollama service after an explicit click. The model returns source line numbers. The browser saves selected draft labels through the existing opt-in journey storage. The raw paste is discarded after the intake dialog is dismissed.

PDF files are read in the browser and are not uploaded. The local server fetches approved public URLs when you request an import. It does not retain the response. Opt-in journey storage can include selected draft labels, page or line references, a fingerprint and the official URL and retrieval date. Uploaded filenames and unselected source text are omitted from storage.
Public templates ship with the app. Source input stays in browser memory until review ends. Save only selected structured fields and citations, preferences, progress, notes and blocker state for resume with consent. Anyone using that browser profile may see saved data until cleared or evicted. Provide per-journey and all-data removal. Session-only mode loses progress on close.

Card edits remain in memory until dismissed. Copy transfers preview text to the system clipboard, beyond app deletion. No analytics or external model calls. Hosting may record request metadata. Verify retention before launch. Future local inference must preview the selected excerpts sent to the local service. Review sync retention before enabling accounts.

## Local preview
Saving is opt-in. It includes template answers about document applicability, personal step labels, notes, checks and blocker categories until deletion or browser eviction. Avoid real sensitive information. Only the confirmed category persists from the blocker dialog. Optional local classification sends the visible description to the configured local Ollama service after an explicit click. External source links open the Ministry site. No app analytics.
