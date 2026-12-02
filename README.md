# Arete Luxury Advisory website

This repository holds the website for **Arete Luxury Advisory LLC** at
<https://areteluxuryadvisory.com>.

For now the site is a single "full website coming soon" holding page. The full
site will be built here later.

## The one rule to remember

**Anything merged into the `main` branch goes live automatically.**

Cloudflare watches this repository. When a change lands in `main`, Cloudflare
publishes it to areteluxuryadvisory.com within a few minutes. There is no
separate "publish" button and no approval step after the merge.

That is why changes are never made directly on `main`. They are made on a
separate branch and proposed in a **pull request**, so you can look at them first.

## Who controls what

- **GitHub:** the organization `arete-luxury-advisory` owns this repository,
  `website`. The repository is **public**: anyone can read every file and its
  full history.
- **Mark Dozar is the organization's Owner**, GitHub's highest admin role. As
  Owner he controls who has access, the organization's settings and installed
  apps, and can delete the repository. Mark should keep GitHub two-factor
  authentication on and keep his recovery codes somewhere safe offline: while
  he is the only Owner, nobody else could manage the organization if he lost
  access to his account.
- **Other editors** get **Write** access to this repository only, never Owner.
  Write lets them propose and merge pull requests.
- **Two GitHub apps** may access this repository, and only this repository:
  **Cloudflare Workers and Pages** (publishes the site) and the **ChatGPT
  Codex connector** (lets Codex propose changes).
- **Cloudflare:** the Worker named `arete-website` publishes the site from
  `main` and builds the preview links.
- **Protection on `main`:** once the GitHub ruleset is on, GitHub refuses any
  change to `main` that does not come through a pull request.

## What is in this repository

| Item | What it is | Who should edit it |
| --- | --- | --- |
| `public/` | **The website itself.** Every file in this folder is published, and nothing outside it is. | Owners and the AI assistant |
| `public/index.html` | The home page (currently the holding page). | Owners and the AI assistant |
| `public/404.html` | The "Page not found" page, shown when someone visits an address that does not exist. | Owners and the AI assistant |
| `public/styles.css` | The look of the site: brand colors, fonts, spacing and layout. | Owners and the AI assistant |
| `public/favicon.svg`, `public/favicon.ico`, `public/apple-touch-icon.png` | The gold "A" icon shown in browser tabs, bookmarks and phone home screens. | Owners and the AI assistant |
| `public/og-image.png` | The picture shown when the site is shared on LinkedIn, in messages, and so on. It shows the home page headline, so update it if the headline changes. | Owners and the AI assistant |
| `public/robots.txt`, `public/sitemap.xml` | Tell search engines what to index. Add each new page to the sitemap. | Owners and the AI assistant |
| `wrangler.jsonc` | Cloudflare settings (site name, which folder to publish, preview links). | Technical helper only |
| `package.json`, `package-lock.json` | Pin the versions of Cloudflare's publishing tool (Wrangler) and of npm. | Technical helper only |
| `AGENTS.md` | Rules that ChatGPT Codex and other AI assistants follow when editing or reviewing this repository. | Owners, on purpose only |
| `README.md` | This guide. | Owners, on purpose only |
| `.gitignore`, `.gitattributes`, `.editorconfig` | Housekeeping: which files Git ignores, and how line endings and text are stored. | Technical helper only |

In short: **the site files live in `/public`.** If a change touches anything
else, ask why before merging it.

## How to make a change safely

1. **Ask for the change.** Describe it to ChatGPT Codex. When it finishes, read
   its summary and the changed files, then use Codex's option to open a pull
   request. Codex never changes the live site by itself. If you edit a file
   directly on GitHub instead, choose **Create a new branch for this commit and
   start a pull request** when you save, never **Commit directly to the `main`
   branch**.
2. **Open the preview.** Within a few minutes Cloudflare builds a temporary
   copy of the whole site with your change in it, at
   `https://<branch-name>-arete-website.mark-dozar.workers.dev`. For
   `<branch-name>`, take the branch name shown near the top of the pull
   request, in lowercase, with `/` and any other symbols changed to `-`. For
   example, branch `codex/new-headline` previews at
   `https://codex-new-headline-arete-website.mark-dozar.workers.dev`.
   Cloudflare sometimes also posts a **Preview** link as a comment on the pull
   request, but not reliably (it often skips the first version and some
   updates), so use the address above. A missing comment is normal.
3. **Check the preview** on a computer and on a phone. Read the pull request
   summary to see what changed and where to look.
4. **Happy with it?** Click **Merge pull request** on GitHub. The change goes
   live on areteluxuryadvisory.com automatically.
5. **Not happy?** Ask Codex for adjustments, or click **Close pull request**
   without merging. Nothing goes live.

Good to know about previews:

- Preview links work for anyone who has the link, so do not share them widely.
  Search engines are told not to index them.
- Very long branch names (about 50 characters or more) get a shortened preview
  address with a short code added. If the address from step 2 does not load,
  open the check named **Workers Builds: arete-website** near the bottom of the
  pull request and choose **Details** (this needs the Cloudflare login). The
  last lines of Cloudflare's build log show the exact **Preview URL**.
- If there is no preview at all, a Cloudflare setting may be off:
  Cloudflare dashboard > **Workers & Pages** > **arete-website** > **Settings** >
  **Builds** > **Previews Base** > **Builds for Preview branches**.

## How to undo a bad change

Do both steps if something broken went live.

1. **Instant fix (Cloudflare).** Go to <https://dash.cloudflare.com> >
   **Workers & Pages** > **arete-website** > **Deployments**. Find the last
   deployment that was good, open its three-dot menu (**...**) and choose
   **Rollback**. The live site switches back within seconds.
2. **Permanent fix (GitHub).** Open the merged pull request that caused the
   problem and click **Revert**. GitHub creates a new pull request that undoes
   the change. Merge that pull request.

Why both? A Cloudflare rollback is temporary. The next time anything is merged
into `main`, Cloudflare publishes whatever `main` contains, which would bring the
bad change back unless it has been reverted on GitHub.

## Brand reference

| Role | Color | Hex |
| --- | --- | --- |
| Primary | Deep Navy | `#0F233C` |
| Secondary | Warm Slate / Charcoal | `#2D3748` |
| Accent | Brushed Champagne Gold | `#C5A059` |
| Background | Alabaster White | `#F9FAFB` |

- Headings: **Cormorant Garamond**. Body text: **Inter**. Both load from Google Fonts.
- Gold text is readable only on the navy background. On white or alabaster, use
  gold only for thin decorative lines, never for words.
- Supporting text on navy uses Mist (`#C9D2DE`), a softened Alabaster.

## Never put these in this repository

This repository is public. Do not add passwords, API keys or other secrets,
personal home addresses, personal phone numbers, or personal email addresses.

Deleting a file does not remove it from the history. If a password or key is
ever committed, treat it as leaked and change it at once.

## For technical helpers

The site is plain HTML and CSS with no build step. Cloudflare Workers Builds
deploys it from `main` with `npx wrangler deploy` and builds previews for other
branches with `npx wrangler preview`, using the Wrangler version pinned in
`package.json`.

Requires Node.js 22.12 or later (Cloudflare's builds use Node.js 24):

```sh
npm ci           # installs the exact versions in package-lock.json
npm run dev      # local copy at http://localhost:8787
npm run check    # wrangler deploy --dry-run: checks the setup, publishes nothing
```

There are deliberately no npm scripts that publish. Publishing happens only
through Cloudflare's builds from GitHub.

- **Codex environment:** set its Install script to `npm ci`, so Codex never
  rewrites `package-lock.json`.
- **`packageManager` in `package.json`** pins the npm version that wrote
  `package-lock.json` (npm 11.11.0). Cloudflare's builds install that npm
  before installing dependencies; their default (npm 10) can reject a lockfile
  written by a newer npm. If you regenerate the lockfile with another npm
  version, update this field to match `npm -v`.
- **The `ws` override in `package.json`** patches security advisory
  GHSA-37g9-w4hg-h9qr in a package that Wrangler's local preview server uses.
  Remove it once `npm ls ws` shows Wrangler bringing in ws 8.23.1 or later on
  its own.
- **After areteluxuryadvisory.com is attached and working:** add
  `"workers_dev": false` to `wrangler.jsonc` (the file explains where), so the
  site stops being served at a second, workers.dev address. Preview links keep
  working.

A page saved as `public/example.html` is served at `/example` (the `.html` is
dropped and `/example.html` redirects there). Link to pages without `.html`.
