# Scholarship source updater

GitHub Actions checks 27 approved sources daily at 02:23 UTC (07:53 India time). The workflow also supports manual runs. [Fixed source registry](../scripts/scholarship-sources.mjs)

## What the updater proposes

- The National Scholarship Portal checker matches known schemes to exact listing names and reads student deadlines separately from institute or verification deadlines. Degree and diploma entries must agree for a shared journey. Newly observed listings appear in the observation file for review.
- The Sitaram Jindal Foundation FAQ can renew rolling-intake evidence when it still explicitly supports it.
- Other pages and PDFs are monitored for content and application-link changes. Their rules, eligibility, and dates require a human review. Reviewers can use the provider links in the run summary or PR to check the differences.
- Recheck the Azim Premji Foundation's fresh-application dates manually. Its rendered public page was reviewable, while the direct automated request returned HTTP 403.
- Review NEC fresh intake separately from renewal, and confirm the MahaDBT 2.0 and Tata Capital Pankh application windows with their providers. The updater monitors the scheme rules and Tata Capital's program overview. The Pankh application partner publishes its deadlines separately and requires a manual check.
- Failed requests, inaccessible pages, duplicate rows and conflicting dates leave the reviewed data in place. Existing availability freshness rules still apply.

The job proposes edits to [status evidence](../data/scholarship-status.json) and [source observations](../data/scholarship-source-observations.json) on an automation branch. It opens one review PR and does not overwrite an open review branch. Merging approved status changes updates the next build. To update a journey’s instructions or add a newly discovered scholarship, review its official source and create a versioned template separately.

The run summary and review PR show old and proposed application dates side by side, with a link to the official source. The report names new or missing NSP listings and listings whose observed dates changed. A missing listing means the checker did not see it in that response. Manual checks explain whether an application date was ambiguous, routes disagreed, or the provider was unavailable.

## Run and review

- Run a read-only check locally with `node scripts/scholarship-updater.mjs`.
- Run `npm test` for parser, deadline and failure cases.
- Use the **Scholarship source updater** workflow to run a check manually after the workflow is on the default branch.
- Review the run summary for unreachable sources. When a provider uses a portal shell or denies automation, confirm the information directly. Do not refresh the reviewed date from partial content.

GitHub requires the repository’s **Allow GitHub Actions to create and approve pull requests** setting for the workflow to create review PRs. The workflow requests write access only in its proposal job. The job never approves or merges a PR.
## Verify school and returning learner sources

Run **Scholarship source updater** from Actions with **Check the seven new sources without writing changes** selected. A manual run on a non-default branch also performs this verification. The report lists which sources responded directly, which used an official alternate, and which remain unavailable. Verification fails if neither an original endpoint nor its registered alternate returns usable evidence.

The updater stores alternate observations separately so a timeout never replaces the last primary snapshot. The report counts sources reached and separately counts sources that answer the intended check. The official Rajasthan scholarship directory confirms scheme listings only. It appears as partial evidence and produces a manual review item for current orders and dates. Alternate observations never update application dates on their own.
