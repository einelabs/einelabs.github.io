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

GitHub Pages publishes the `main` branch from the repository root to <https://einelabs.github.io/>. HTTPS is enforced there. There is no `CNAME` file and no custom domain on the Pages site. `einelabs.com` does not point at this repository. See `AGENTS.md` for the rules on merging, DNS and legal text.

The privacy pages are drafts. Each says so, carries a review banner and is marked `noindex`. They are not an approved policy and they are not in force. Do not link them from Google Play before the Product Owner has approved their publication. Google Play also needs a separate privacy policy URL, which these drafts do not yet provide.

The account-deletion pages are publication-ready candidates for Google Play's account-deletion web resource. They carry no draft banner and no `noindex` marker, and they name the app "Eine" and the developer "Eine Labs Oy". Their in-app path (Settings, Manage account, Deletion request) is only true after the backend and app deletion process has been activated. The processing period (first answer within 7 days, completion and email confirmation within 30 days of the verified request, target 14 days) and the statement that the retention period of the deletion-request record and the account retirement record is not yet fixed are Product Owner decisions.

Merging to `main` publishes both the draft privacy pages and the deletion pages. Merge only with explicit Product Owner approval, and only once deletion is activated. The public URLs of the deletion pages are:

- <https://einelabs.github.io/delete-account/> (Finnish)
- <https://einelabs.github.io/en/delete-account/> (English)

## Preview

From the repository root:

```bash
python3 -m http.server 4173
```

Open `http://127.0.0.1:4173/`, `/privacy/`, `/en/privacy/`, `/delete-account/` and `/en/delete-account/`.

## Check

```bash
node scripts/check-site.js
```

The same check runs on pull requests. It does not publish the site.

A file named `.nojekyll` is present so GitHub Pages serves the files as they are, without a Jekyll build.
