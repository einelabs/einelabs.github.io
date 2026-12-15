# einelabs.github.io

Public website for Eine Labs Oy. The site is a small set of static files. There is no build step and no application framework.

| Path | Page |
| --- | --- |
| `index.html` | Finnish landing page |
| `styles.css` | Shared styles |
| `assets/` | Logo and other visual files |
| `privacy/index.html` | Finnish privacy-policy draft, served at `/privacy/` |
| `en/privacy/index.html` | English privacy-policy draft, served at `/en/privacy/` |
| `delete-account/index.html` | Finnish account-deletion page, publication-ready candidate, served at `/delete-account/` |
| `en/delete-account/index.html` | English account-deletion page, publication-ready candidate, served at `/en/delete-account/` |
| `docs/publication-checklist.md` | What must be true before a merge publishes the deletion pages |
| `scripts/check-site.js` | Static checks (links and anchors, language alignment, timeline wording, publication state) |
| `scripts/activation-state.json`, `scripts/activation-states.js`, `scripts/set-activation-state.js` | The `before` and `after` publication state |

GitHub Pages publishes the `main` branch from the repository root to <https://einelabs.github.io/>. HTTPS is enforced there. There is no `CNAME` file and no custom domain on the Pages site. `einelabs.com` does not point at this repository. See `AGENTS.md` for the rules on merging, DNS and legal text.

The privacy pages are drafts. Each says so, carries a review banner and is marked `noindex`. They are not an approved policy and they are not in force. Do not link them from Google Play before the Product Owner has approved their publication. Google Play also needs a separate privacy policy URL, which these drafts do not yet provide.

The account-deletion pages are publication-ready candidates for Google Play's account-deletion web resource. They carry no draft banner and no `noindex` marker, and they name the app "Eine" and the developer "Eine Labs Oy". Merging them is still a Product Owner decision, and the checklist in `docs/publication-checklist.md` lists what must be true first.

The public URLs of the deletion pages are:

- <https://einelabs.github.io/delete-account/> (Finnish)
- <https://einelabs.github.io/en/delete-account/> (English)

## Publication states

Two pull requests matter. Neither is merged without explicit Product Owner approval, because every merge to `main` publishes the site.

| Merge | What goes live | Condition |
| --- | --- | --- |
| Nothing merged | `main` today: landing page only. No privacy page, no deletion page. | None. |
| Pull request 1 (`cursor/website-privacy-pages-6522`) | Landing page with footer links, the two privacy drafts (`noindex`, review banner) and the two deletion pages as drafts (`noindex`, "not activated" banner). The deletion drafts name the in-app path as if it existed, and they carry the older timeline wording. | Not recommended. The publication pull request supersedes it. |
| Publication pull request (`cursor/website-deletion-publication-6cf1`, base `main`) in state `before` | Everything in pull request 1, but the deletion pages are final wording without a draft marker and are indexable. The privacy drafts stay drafts. The deletion pages offer the email request path and state that the in-app path is not yet available. | Backend deletion activated and verified, the support mailbox verified, Product Owner approval of the wording. See `docs/publication-checklist.md`. |
| One later commit that runs `node scripts/set-activation-state.js after` (state `after`) | The same pages, with the in-app path (Settings, Manage account, Deletion request) described as available. | An app build with deletion switched on is available to the people the pages address, and the in-app path was exercised. |

The publication pull request contains pull request 1 as an ancestor, so merging it makes pull request 1 redundant. The incremental changes since pull request 1 are the comparison between `cursor/website-privacy-pages-6522` and `cursor/website-deletion-publication-6cf1`.

### What the state controls

`scripts/activation-state.json` holds the state, `before` or `after`. The wording that depends on it sits in marked passages (`<!--activation:NAME-->` ... `<!--/activation:NAME-->`) in the four legal pages, and `scripts/activation-states.js` holds both versions of each passage in Finnish and English. To switch state, run:

```bash
node scripts/set-activation-state.js after
node scripts/check-site.js
```

The script rewrites the marked passages and the state file, and nothing else. Commit that as one commit. `node scripts/check-site.js` fails when a page disagrees with the stored state, when `before` names the in-app path, and when `after` still says the in-app path is unavailable. The script does not commit, push or publish.

The processing times are the same on all four legal pages: a first response within 7 days, a target of completion within 14 days after identity verification, and normal processing completed within 30 days after identity verification. The check pins this wording in both languages.

The retention and backup statements on the deletion pages follow the DISCLOSURE FACTS (DF-1 to DF-9) of the deletion coverage matrix in the backend repository (`docs/operations/EINE_DELETION_COVERAGE_MATRIX_V1.md`). The pages publish only what the matrix marks as implemented or decided: no automatic end date for any retained record today, database backups restorable for 7 days with up to 3 further days stored (about 10 days at most), 7 days of Blob soft delete for cloud backup files, and a backup-file record that can remain after its file is deleted (finding F-1, backend decision pending). Proposed periods (90 days, 12 months, 14-day operator log) are not published until approved and implemented, and `check-site` rejects 90-day and 12-month figures. Retained records are called pseudonymous, never anonymous.

## Preview

From the repository root:

```bash
python3 -m http.server 4173
```

Open `http://127.0.0.1:4173/`, `/privacy/`, `/en/privacy/`, `/delete-account/` and `/en/delete-account/`.

## Check

```bash
node scripts/check-site.js
node scripts/check-site.js --strict
```

The same check, without `--strict`, runs on pull requests. It does not publish the site. It prints every open item of `docs/publication-checklist.md` as a warning. With `--strict`, an open checklist item that applies to the current state is a failure. Use `--strict` as the last step before asking for approval to merge.

A file named `.nojekyll` is present so GitHub Pages serves the files as they are, without a Jekyll build.
