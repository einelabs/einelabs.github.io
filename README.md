# einelabs.github.io

Public website for Eine Labs Oy. The site is a small set of static files. There is no build step and no application framework.

| Path | Page |
| --- | --- |
| `index.html` | Finnish landing page |
| `styles.css` | Shared styles |
| `assets/` | Logo and other visual files |
| `privacy/index.html` | Finnish privacy-policy draft, served at `/privacy/` |
| `en/privacy/index.html` | English privacy-policy draft, served at `/en/privacy/` |
| `delete-account/index.html` | Finnish account-deletion draft, served at `/delete-account/` |
| `en/delete-account/index.html` | English account-deletion draft, served at `/en/delete-account/` |

GitHub Pages publishes the `main` branch from the repository root to <https://einelabs.github.io/>. HTTPS is enforced there. There is no `CNAME` file and no custom domain on the Pages site. `einelabs.com` does not point at this repository. See `AGENTS.md` for the rules on merging, DNS and legal text.

The privacy and account-deletion pages are drafts. Each page says so. They are not an approved policy and they are not in force. Merging to `main` would publish those drafts on the GitHub Pages address. Do not merge until the Product Owner has approved that publication. Do not link the drafts from Google Play before that approval.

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
