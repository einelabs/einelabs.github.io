# Publication checklist

Merging to `main` publishes the site. A passing `node scripts/check-site.js` does not authorise publication. The check prints every open item below as a warning. `node scripts/check-site.js --strict` fails while any item that applies to the current state in `scripts/activation-state.json` is open. Tick an item (`- [x]`) in the pull request only when the evidence exists. Do not tick an item on behalf of the Product Owner.

## Before: required to merge the publication pull request (state `before`)

- [ ] Support mailbox verified. A test message sent to `support@einelabs.com` from an outside address was received and read by Eine, and a reply from that mailbox reached an outside inbox without being rejected or sent to junk. DNS observed on 15 December 2026: `einelabs.com` has one MX record, `einelabs-com.mail.protection.outlook.com` (Exchange Online Protection), and an SPF record that includes Microsoft. DNS cannot show that the mailbox `support@` exists. Port 25 was not reachable from the build VM, so no mailbox probe was possible. `einelabs.fi` has a null MX and must not be published.
- [ ] Reply deliverability checked. `einelabs.com` publishes DMARC `p=reject` with strict alignment, and both Microsoft DKIM selectors publish an empty key. Confirm that the verification reply and the deletion confirmation from the support mailbox pass SPF/DMARC alignment at an outside inbox.
- [ ] Backend deletion is activated and independently verified (source authorisation, runtime enable, rehearsal completed), so that an emailed request can be carried out. The activation procedure is in the backend repository.
- [ ] The operator procedure for an emailed request exists and has been rehearsed once end to end with a test account the Product Owner has authorised: verification reply, governed deletion, sign-in service user removal, email confirmation.
- [ ] Product Owner approved the Finnish and English deletion wording, including the three processing times (7, 14 and 30 days) and the statements that no end date has been decided for the retained records.
- [ ] Product Owner approved publishing the privacy pages as drafts (`noindex`, review banner). They are not an approved privacy policy and must not be linked from Google Play.
- [ ] The retained-record, backup and provider statements still match the DISCLOSURE FACTS (DF-1 to DF-9) of the deletion coverage matrix in the backend repository (`docs/operations/EINE_DELETION_COVERAGE_MATRIX_V1.md`). The pages were last aligned with it at backend commit `6cb8c17`. Re-read it if the matrix has changed since.
- [ ] Legal confirmation of the timeline anchor. The 14-day target and the 30-day normal processing are stated as running from identity verification. GDPR Article 12(3) runs from receipt of the request (one month, extendable by two months with notice), and Article 12(6) allows asking for additional information to confirm identity. Counsel should confirm that anchoring both periods to identity verification is acceptable, and whether the 30-day figure must carry the extension wording that the matrix suggests. The pages say only that the periods are service commitments that do not limit statutory rights.
- [ ] The private operator record of completed deletions, which the pages describe, exists in the operating procedure and is protected as personal data. It does not exist yet in the backend evidence (matrix section 4).
- [ ] Provider deleted-user retention is known. Microsoft documents a recoverable period for deleted Entra users, and the matrix lists whether it applies to Eine's directory as unresolved. The pages say it is not confirmed. Replace that sentence once it is known.
- [ ] Production values the pages name without confirming are confirmed or the wording is kept as is: database backup retention (7 days, long-term retention off), Blob soft-delete period (7 days) and application log retention.
- [ ] Backup-file record decision (matrix finding F-1). The pages say the backup-file record can remain after the file is deleted. If the backend later deletes or scrubs that row on purge, update the page in the same change.

Proposed retention periods in the matrix (DF-9: 90 days for the retired sign-in record, 12 months for the deletion record and consent audit, 90 days for the support email thread, 14 days for the operator log) are not published. Publish a period only after the Product Owner approves it and the backend implements it, or, for the support mailbox, after it is approved and operated as a documented procedure. `scripts/check-site.js` rejects 90-day and 12-month figures on the legal pages.

## After: required to switch to state `after` (`node scripts/set-activation-state.js after`)

- [ ] An app build that offers Settings, Manage account, Deletion request is available to the people the pages address (Google Play Internal testing track or later), with deletion switched on in that build.
- [ ] The in-app path was exercised against the activated backend by a test account the Product Owner authorised.
- [ ] Product Owner approved the `after` wording.
