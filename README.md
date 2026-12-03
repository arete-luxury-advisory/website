# Arete Luxury Advisory website

This repository holds the website for **Arete Luxury Advisory LLC** at
<https://areteluxuryadvisory.com>.

The site has four pages (Home, Advisory Services, Principal & Research, and
Contact) and a contact form that sends each inquiry to Mark's Google
Workspace inbox as its own email, starred and labeled "Website inquiries".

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
- **Protection on `main`:** a GitHub ruleset refuses any change to `main`
  that does not come through a pull request, and it keeps the merge button
  locked until Cloudflare's build check, **Workers Builds: arete-website**,
  has passed. Nobody can bypass it, including the Owner. GitHub also blocks
  commits that contain passwords or keys (push protection), and deletes a
  pull request's branch once it is merged.

## What is in this repository

| Item | What it is | Who should edit it |
| --- | --- | --- |
| `public/` | **The website itself.** Every file in this folder is published, and nothing outside it is. | Owners and the AI assistant |
| `public/index.html` | The home page. | Owners and the AI assistant |
| `public/services.html` | Advisory Services (`/services`). | Owners and the AI assistant |
| `public/principal.html` | Principal & Research, about Mark (`/principal`). | Owners and the AI assistant |
| `public/contact.html` | Contact, with the inquiry form (`/contact`). Its field names, form action and security-check settings (`data-sitekey`, `data-action="contact"`) must not change without the technical helper. | Owners and the AI assistant (wording only) |
| `public/thank-you.html`, `public/inquiry-not-sent.html` | Shown after the form is sent, or if it could not be sent. Hidden from search engines. | Owners and the AI assistant |
| `public/404.html` | The "Page not found" page, shown when someone visits an address that does not exist. | Owners and the AI assistant |
| `public/styles.css` | The look of the site: brand colors, fonts, spacing and layout. | Owners and the AI assistant |
| `public/favicon.svg`, `public/favicon.ico`, `public/apple-touch-icon.png` | The gold "A" icon shown in browser tabs, bookmarks and phone home screens. | Owners and the AI assistant |
| `public/og-image.png` | The picture shown when the site is shared on LinkedIn, in messages, and so on. It shows the home page headline, so update it if the headline changes. | Owners and the AI assistant |
| `public/robots.txt`, `public/sitemap.xml` | Tell search engines what to index. Add each new page to the sitemap. | Owners and the AI assistant |
| `src/index.js` | The contact form handler: the site's only server code. | Technical helper only |
| `wrangler.jsonc` | Cloudflare settings (site name, which folder to publish, the form handler, preview links). | Technical helper only |
| `package.json`, `package-lock.json` | Pin the versions of Cloudflare's publishing tool (Wrangler) and of npm. | Technical helper only |
| `AGENTS.md` | Rules that ChatGPT Codex and other AI assistants follow when editing or reviewing this repository. | Owners, on purpose only |
| `README.md` | This guide. | Owners, on purpose only |
| `.gitignore`, `.gitattributes`, `.editorconfig` | Housekeeping: which files Git ignores, and how line endings and text are stored. | Technical helper only |

In short: **the site files live in `/public`.** If a change touches anything
else, ask why before merging it.

## The contact form

1. A visitor fills in the form on `/contact`. Cloudflare Turnstile, a
   privacy-friendly security check, confirms a person is sending it.
2. The site's form handler (`src/index.js`) checks every field and the
   security check, then passes the inquiry to a small Google Apps Script in
   Mark's Google Workspace account.
3. The Apps Script emails the inquiry to Mark's normal inbox. A Gmail
   filter stars it, labels it **Website inquiries** and marks it important,
   so that label is the list of leads. There is no spreadsheet.
4. To answer, use the **Write back to …** button in the email. It opens a new
   email to the person who wrote in. (The email comes from Mark's own
   account, so Gmail's Reply button may address Mark instead.)
5. The visitor sees "Inquiry sent." If anything failed, they see "Your inquiry
   was not sent" and can try again.

Good to know:

- **Preview links do not send inquiries.** Previews (the links with a branch
  name in front) do not get the live site's keys, so the form on a preview
  shows the "not sent" page.
- **If inquiries stop arriving:** in the Cloudflare dashboard, open
  **Workers & Pages** > **arete-website** > **Observability** (logs). Each
  attempt is logged as `sent`, `sent-duplicate` (a double click, ignored)
  or `not-sent` with a short reason, such as `turnstile-...` (security check)
  or `delivery-...` (the Apps Script or its email). The logs never contain
  what visitors typed.
- The form's keys are stored in Cloudflare as **secrets** (Workers & Pages >
  arete-website > Settings > Variables and Secrets), never in this
  repository: `TURNSTILE_SECRET_KEY`, `CONTACT_WEBHOOK_URL` and
  `CONTACT_WEBHOOK_TOKEN`. The Turnstile *sitekey* in `public/contact.html` is
  public by design.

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
4. **Happy with it?** Wait for the check **Workers Builds: arete-website** near
   the bottom of the pull request to show a green tick (usually a minute or
   two; the merge button stays locked until then). Then click the green merge
   button on GitHub (**Merge pull request** or **Squash and merge**) and
   confirm. The change goes live on areteluxuryadvisory.com automatically. If
   the check fails (a red cross), do not try to get around it: ask Codex to
   fix the problem, or ask the technical helper.
5. **Not happy?** Ask Codex for adjustments, or click **Close pull request**
   without merging. Nothing goes live.

Good to know about previews:

- Preview links work for anyone who has the link, so do not share them widely.
  Search engines are told not to index them.
- The site's address is areteluxuryadvisory.com. The workers.dev address
  without a branch name in front, `arete-website.mark-dozar.workers.dev`, is
  switched off on purpose and does not show the site.
- Very long branch names (about 50 characters or more) get a shortened preview
  address with a short code added. If the address from step 2 does not load,
  click the check named **Workers Builds: arete-website** near the bottom of
  the pull request (under **All checks have passed**, click the arrow to show
  it), then the link next to **Build ID**. That opens the build in Cloudflare
  (this needs the Cloudflare login); its blue **Visit** button at the top
  right opens the preview.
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

To try the contact form locally, create a file named `.dev.vars` (Git ignores
it) with Cloudflare's public Turnstile **test** secret and a stand-in for the
Apps Script, for example:

```sh
TURNSTILE_SECRET_KEY=1x0000000000000000000000000000000AA
CONTACT_WEBHOOK_URL=http://127.0.0.1:8799/exec
CONTACT_WEBHOOK_TOKEN=local-test-token
```

and temporarily set `data-sitekey` in `public/contact.html` to the test
sitekey `1x00000000000000000000AA` (never commit that). Anything listening on
port 8799 that answers `{"ok": true}` will do as the stand-in. With the test
secret, the handler skips its hostname and action checks, because test tokens
carry neither. It accepts a test secret only on a local address: on the live
site it refuses every inquiry and logs `test-secret-on-live-site`, so a test
secret pasted there by mistake cannot switch spam protection off.

- **Form handler:** `src/index.js` runs only for `/api/*`
  (`run_worker_first` in `wrangler.jsonc`), so pages and files never invoke
  it and cost nothing. It accepts only same-site form posts of up to 64 KB,
  verifies the Turnstile token (including its action and hostname with the
  real key), and redirects to `/thank-you` or `/inquiry-not-sent`. Each
  inquiry carries an id derived from its Turnstile token, so a double click or
  a resend of the same form is recognized and not emailed twice.
- **Apps Script:** the receiving script is a standalone Apps Script project
  ("Arete website inquiries") in Mark's Google Workspace Drive, deployed as a
  web app (Execute as: Me; Who has access: Anyone). It checks the shared token
  (`CONTACT_WEBHOOK_TOKEN`, stored as the script property `SHARED_TOKEN`),
  skips ids it has already sent, and emails the inquiry to Mark. Its only
  Google permission is "Send email as you". If the email cannot be sent it
  answers with an error, so the visitor sees "not sent" and can try again.
  The script and its setup notes are kept outside this repository. After editing it,
  deploy a **new version of the same deployment** so its address does not
  change.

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
- **`"workers_dev": false` in `wrangler.jsonc`** turns off the site's plain
  workers.dev address, `arete-website.mark-dozar.workers.dev`, so visitors use
  areteluxuryadvisory.com. `"preview_urls": true` is a separate setting. It
  keeps the branch preview links working, and it also gives every published
  version its own hard-to-guess workers.dev link (Cloudflare calls these
  Version URLs and lists them under Deployments; the link for the live version
  runs the live site). Keep both in the file: a switch made only in the
  Cloudflare dashboard is undone by the next publish. With
  this setting, the build log for `main` lists no workers.dev address and says
  `No targets deployed for arete-website`. That is expected, not an error. To
  bring the workers.dev address back, change `false` to `true` and merge that
  change into `main`.

A page saved as `public/example.html` is served at `/example` (the `.html` is
dropped and `/example.html` redirects there). Link to pages without `.html`.
