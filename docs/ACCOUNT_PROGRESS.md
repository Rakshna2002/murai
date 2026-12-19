# Optional account progress preview

Murai’s configured web preview uses Supabase Auth email codes and a private Postgres account copy. Open **Guest → Account progress**, sign in, and choose **Check account copy**. Compare device and account progress before saving to the account or applying the listed changes to the device. A save replaces the cloud copy. Applying account progress preserves other device journeys and skips changes that conflict with local blockers or the device journey limit. Use the existing device-saving preference to keep restored progress across reloads.

The account copy includes verified template versions and completed step counts. Private notes, blocker descriptions, documents, searches, and personal or practice journeys stay on the device. Sign-in lives in tab memory. **Erase account progress** removes the copy’s progress while retaining a revision marker that prevents older devices from restoring it by accident. The preview supports progress erasure and sign-out. Self-serve deletion of the sign-in identity needs a separate server-side flow.

## Configure a staging project

1. Apply `supabase/migrations/202612200001_account_progress.sql` to the staging project. It enables owner-only reads and limits writes to a revision-checked database function.
2. Configure Supabase Auth to send email codes. Include `{{ .Token }}` in the email template for the passwordless flow and verify mail delivery with staging accounts. [Supabase passwordless sign-in reference](https://supabase.com/docs/reference/javascript/auth-signinwithotp)
3. Set `VITE_SUPABASE_URL` to the project’s HTTPS origin and `VITE_SUPABASE_PUBLISHABLE_KEY` to its browser publishable key in the local or hosting environment. Keep secret and service-role keys on the server. [Supabase API key reference](https://supabase.com/docs/guides/getting-started/api-keys)
4. Run `npm run dev` locally or rebuild and publish the web output on HTTPS. Unconfigured builds and the standalone file hide the account tools and work as guest previews.

Before enabling for learners, use two separate staging accounts to verify working email delivery, reload and sign-in, isolation, conflict recovery, and data erasure against the managed project. `npm test` exercises the SQL in embedded PostgreSQL. `npm run e2e:accounts` uses a local provider fixture. No hosted project or production email delivery is configured by this change.
