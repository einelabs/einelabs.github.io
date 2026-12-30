# Website agent notes

The repository maintains Eine Labs Oy's public website and public-facing information. It complements the app, backend and ETL repositories. These notes are stable operating rules. They are not a project-status log.

## Source of truth

- Website source is authoritative for published website content.
- The app and backend repositories are authoritative for implemented application behavior.
- Approved governance contracts are authoritative for privacy, deletion and retention commitments.
- Marketing drafts must not override actual implementation or an approved privacy contract.
- A feature on `main` in another repository is not evidence that it is deployed, migrated or activated.

## Engineering conventions

- Preserve the lightweight static site. Do not add a framework, a build step or a new host unless the existing site cannot do the job.
- Reuse `styles.css` and the files in `assets/`.
- Keep layouts usable on a narrow phone screen.
- Use semantic HTML.
- Provide Finnish and English where the page is public legal or support information. Keep the meaning equivalent.
- Keep navigation and footer links consistent across pages that share a language.
- Avoid new dependencies.
- Do not add tracking or analytics without explicit approval.
- Do not commit secrets, credentials, connection strings or personal data.

## Privacy and legal content

- Distinguish draft wording from an approved policy. A draft stays marked as a draft.
- Never describe planned functionality as already operational.
- Do not invent a lawful basis, a retention period or any other legal commitment.
- Where an approved contract does not answer the point, write a separate proposal and mark it for Product Owner and legal review.
- Product Owner review is required before a privacy or account-deletion statement is published.
- The public support address is `support@einelabs.com`. The address `support@einelabs.fi` is not operational and must not be published as a contact.
- Finnish and English versions must say the same thing.
- The processing times for deletion are the same in every legal page and language: a first response within 7 days, a target of completion within 14 days after identity verification, and normal processing completed within 30 days after identity verification. Do not state a different period anywhere. `scripts/check-site.js` pins this wording.
- State a retention period for a retained record only when it has been decided. Say "no end date has been decided yet" otherwise. Do not call a retained pseudonymous record anonymous.

## Publishing

- Preparing an ordinary pull request is authorized.
- Merging to the branch GitHub Pages publishes (`main` at the repository root) needs explicit approval. A merge publishes the site.
- Changing DNS or GitHub Pages settings needs explicit approval.
- A passing check does not authorize publication.
- The deletion and privacy pages have a publication state, `before` or `after` in `scripts/activation-state.json`. `before` describes the email request only and does not mention the in-app path. `after` describes both. Change it only with `node scripts/set-activation-state.js`, in one commit, and only once the conditions in `docs/publication-checklist.md` hold. Do not edit the marked `activation` passages by hand.
- Do not tick a `docs/publication-checklist.md` item without evidence, and do not tick an item that names a Product Owner approval on the Product Owner's behalf.
- Do not publish `support@einelabs.com` as a working deletion contact on a state that is merged to `main` until the mailbox has been verified by a test message.
- Do not remove a draft banner or a `noindex` marker on legal pages unless publication of that wording has been approved.

## Validation

Before a pull request, check routes and links, the mobile layout, basic accessibility, Finnish and English consistency, and that the change exposes no personal information or credentials. Run `node scripts/check-site.js`.

## Cross-repository work

Read the app and backend contracts when the website describes product behavior. Do not modify those repositories as part of a website assignment without explicit authorization.
