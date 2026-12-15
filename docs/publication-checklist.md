# Publication checklist

Merging to `main` publishes the site. A passing `node scripts/check-site.js` does not authorise publication. The check prints every open item below as a warning. `node scripts/check-site.js --strict` fails while any item that applies to the current state in `scripts/activation-state.json` is open. Tick an item (`- [x]`) in the pull request only when the evidence exists. Do not tick an item on behalf of the Product Owner.

## Before: required to merge the publication pull request (state `before`)

- [ ] Support mailbox verified. A test message sent to `support@einelabs.com` from an outside address was received and read by Eine, and a reply from that mailbox reached an outside inbox without being rejected or sent to junk. DNS observed on 15 December 2026: `einelabs.com` has one MX record, `einelabs-com.mail.protection.outlook.com` (Exchange Online Protection), and an SPF record that includes Microsoft. DNS cannot show that the mailbox `support@` exists. Port 25 was not reachable from the build VM, so no mailbox probe was possible. `einelabs.fi` has a null MX and must not be published.
- [ ] Reply deliverability checked. `einelabs.com` publishes DMARC `p=reject` with strict alignment, and both Microsoft DKIM selectors publish an empty key. Confirm that the verification reply and the deletion confirmation from the support mailbox pass SPF/DMARC alignment at an outside inbox.
- [ ] Backend deletion is activated and independently verified (source authorisation, runtime enable, rehearsal completed), so that an emailed request can be carried out. The activation procedure is in the backend repository.
- [ ] The operator procedure for an emailed request exists and has been rehearsed once end to end with a test account the Product Owner has authorised: verification reply, governed deletion, sign-in service user removal, email confirmation.
- [ ] Product Owner approved the Finnish and English deletion wording, including the three processing times (7, 14 and 30 days) and the statements that no end date has been decided for the retained records.
- [ ] Product Owner approved publishing the privacy pages as drafts (`noindex`, review banner). They are not an approved privacy policy and must not be linked from Google Play.
- [ ] The retained-record statements still match the deletion coverage matrix in the backend repository (`docs/operations/EINE_DELETION_COVERAGE_MATRIX_V1.md`).

## After: required to switch to state `after` (`node scripts/set-activation-state.js after`)

- [ ] An app build that offers Settings, Manage account, Deletion request is available to the people the pages address (Google Play Internal testing track or later), with deletion switched on in that build.
- [ ] The in-app path was exercised against the activated backend by a test account the Product Owner authorised.
- [ ] Product Owner approved the `after` wording.
