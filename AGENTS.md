# Instructions for AI agents

These rules apply to ChatGPT Codex and to any other AI agent that edits this
repository. Read them before every task and follow them on every task.

An owner's task may widen which files you edit or what content you add. It can
never override these rules: no secrets or personal contact details, no
invented facts, no commits to `main`, and no commands that publish, log in or
change Cloudflare. If a task conflicts with a rule, skip that part and explain
why in your summary.

## What this repository is

- The live website of Arete Luxury Advisory LLC, <https://areteluxuryadvisory.com>.
- **Merging into `main` publishes to the live site automatically** (Cloudflare
  Workers Builds runs `npx wrangler deploy`). There is no staging step after
  the merge. Treat every change as going straight to production.
- **The repository is public.** Anyone can read every file and its full
  history.
- The owners are not developers. They review your work by reading your summary
  and opening the Cloudflare preview link.
- Plain static HTML and CSS: no build step, no framework. Do not add
  frameworks, build tools, npm packages, or client-side scripts. The only
  `<script>` tags allowed are the JSON-LD structured data blocks
  (`type="application/ld+json"`) and the Cloudflare Turnstile script on
  `public/contact.html`, which is the contact form's spam check.
- One small piece of server code, `src/index.js`, receives the contact form at
  `/api/contact`. It checks the Turnstile token, then passes the inquiry to
  Arete's Google Workspace, which emails it to Mark. It
  runs only for addresses under `/api/`; every page is served straight from
  `public/`. Its keys are Cloudflare secrets and never appear in this
  repository.

## Which files you may edit

- **Edit only files under `public/`** unless the owner explicitly asks for
  something else in the task.
- **Never edit these unless the owner explicitly asks:** anything in `src/`,
  `wrangler.jsonc`, `package.json`, `package-lock.json`, anything in `.github/`, `AGENTS.md`,
  `README.md`, `.gitignore`, `.gitattributes`, `.editorconfig`,
  `.assetsignore`, `.node-version`, `public/_headers`, `public/_redirects`.
  The last two sit inside `public/` but are not pages: they change how the
  whole site behaves.
- Do not upgrade or add dependencies, and do not run `npm install` or
  `npm audit fix`. To install the pinned tools, use `npm ci`, which never
  changes `package-lock.json`.

## Commands

- Never publish, log in or change anything on Cloudflare or GitHub settings.
- The only commands that use Wrangler you may run are `npm run check` (the
  same as `npx wrangler deploy --dry-run`: it checks the setup and publishes
  nothing) and `npm run dev` (a local copy of the site).
- Never run any other `wrangler` command, with or without `npx`: not `deploy`
  without `--dry-run`, `preview`, `versions`, `rollback`, `secret`, `delete`,
  `login`, or anything else. Never run any other npm script.

## How to deliver work

1. **Never commit or push directly to `main`.** Work on a new branch.
2. End every task with a summary written as the pull request description
   (template below). In Codex Cloud the owner reviews your changes and opens
   the pull request from Codex. If your environment lets you open pull requests
   yourself, open one from your branch. Never merge a pull request, force-push,
   or delete branches.
3. Keep each pull request to one request from the owner.
4. Write the pull request description in plain English for a non-technical
   reader:
   - what changed and why, in a few short bullet points;
   - **where to look in the preview**: which page and which part of it (for
     example "Home page, the line under the headline"). The preview address is
     `https://<branch-name>-arete-website.mark-dozar.workers.dev` (README.md
     explains how to form it). Cloudflare sometimes also posts it as a pull
     request comment, but not reliably;
   - anything you were unsure about, or facts you need the owner to confirm;
   - whether the check in "Before you finish" ran, and its result.

## Content rules

- **Never invent** credentials, degrees, job titles, clients, client names,
  testimonials, statistics, results, awards, partnerships or quotes. Use only
  facts the owner gives you or that already appear on the site. If copy needs a
  fact you do not have, ask in the pull request description instead of
  guessing.
- Keep the copy factual and in the established executive tone: precise,
  confident and understated. No hype, no exclamation marks, no emojis.
- **Never add secrets**: no API keys, tokens or passwords.
- **Never add personal details**: no home or street addresses, no phone numbers,
  no personal email addresses. The public location is "Colorado, USA"; the
  site also says the firm is based in Vail, Colorado.
- The site has exactly one form: the inquiry form on `public/contact.html`.
  Do not add other forms, email addresses, phone numbers, analytics or tracking
  scripts, cookies, or third-party embeds unless the owner explicitly asks.
- Do not change the inquiry form's field `name`s, its `action` or `method`,
  the `pattern` on the email field, or the Turnstile widget's `data-sitekey` or
  `data-action` (which must stay `contact`) unless the owner asks:
  `src/index.js` depends on them, and a mismatch silently stops inquiries from
  arriving. Preview links cannot reveal this, because previews never send. The
  visible labels, hints and the options in the "Area of interest" list may be
  edited.
- Never publish prices, fees, rates, client or prospect names, or the names of
  properties Arete has worked on. Do not add case studies, client results or
  engagement details unless the owner supplies the exact text and confirms the
  client has agreed to it; even then, keep them anonymous.
- Do not add links to profiles or websites unless the owner supplies the exact URL.

## Brand

- Colors are defined as CSS custom properties at the top of `public/styles.css`.
  Do not introduce new colors without being asked.
  - Deep Navy `#0F233C` (primary), Warm Slate / Charcoal `#2D3748` (secondary),
    Brushed Champagne Gold `#C5A059` (accent), Alabaster White `#F9FAFB`
    (background).
  - One approved tint: Mist `#C9D2DE`, a softened Alabaster used only for
    supporting text on navy (10.4:1) or slate.
- Fonts: **Cormorant Garamond** for headings, **Inter** for body text, both from
  Google Fonts. Do not add other typefaces.
- Gold text passes contrast only on navy (6.5:1) and slate (4.9:1). **Never use
  gold for text on white or alabaster** (2.4:1, fails). Gold may be used for
  thin decorative lines on any background.
- Reuse the existing classes and layout patterns in `public/styles.css` rather
  than writing one-off inline styles.

## Accessibility (WCAG 2.2 AA)

- Exactly one `<h1>` per page; heading levels in order (`h1`, then `h2`, then
  `h3`) with no skipped levels.
- Every meaningful image has `alt` text that says what it shows; purely
  decorative images use `alt=""`.
- Text contrast of at least 4.5:1, or 3:1 for large text (24px and up, or
  18.66px and up in bold). The contrast table at the top of
  `public/styles.css` lists approved pairs.
- Links use descriptive text (not "click here") and stay visually distinct
  from body text.
- Keep the visible keyboard focus style; never remove outlines.
- Keep `lang="en"`, the viewport meta tag, and the `prefers-reduced-motion`
  rules. No autoplaying media.
- Check layouts at a phone width (360px) as well as desktop.

## Pages, links and search engines

- Use root-relative paths for site files and links (`/styles.css`,
  `/favicon.svg`). This matters most in `public/404.html`, which can be shown
  at any address.
- A page saved as `public/services.html` is served at `/services`. Link to
  pages without `.html`, and use the same form in canonical tags and the
  sitemap.
- Every page needs a unique `<title>`, a meta description, a canonical link
  (`https://areteluxuryadvisory.com/...`), the icon links, and the Open Graph
  and Twitter tags used in `public/index.html` (a new page may reuse
  `/og-image.png`).
- `public/og-image.png` is the picture shown when the site is shared. It
  contains the home page headline as an image. If that headline changes, say
  in the summary that the image needs updating.
- Add every new public page to `public/sitemap.xml` and update `<lastmod>` when
  a page changes. Keep `public/robots.txt` allowing all crawlers.
- Keep the JSON-LD structured data in `public/index.html` and
  `public/principal.html` factual and in step with the visible pages.
- `public/thank-you.html` and `public/inquiry-not-sent.html` are shown after
  the contact form is sent (or fails). They are marked `noindex` and stay out
  of the sitemap; they need no canonical link or Open Graph tags.

## Before you finish

- Check that every tag is closed, every link and file path works, and the copy
  has no spelling mistakes.
- If Node.js and network access are available, run `npm ci` and then
  `npm run check`. It must finish without errors. If it could not run, say so
  in the summary.
- Look at your diff. If `package-lock.json` changed, or any file outside
  `public/` changed that the task did not ask for, undo that change before
  finishing.

## Code Review Rules

When reviewing a pull request in this repository, flag:

- any change outside `public/` (above all `src/index.js` and
  `wrangler.jsonc`, which control the contact form and the whole site), and
  any change to `public/_headers` or `public/_redirects`;
- any change to the inquiry form's field names, `action` or `method`, the
  email field's `pattern`, or the Turnstile `data-sitekey` or `data-action`;
- any credential, degree, title, client, testimonial, statistic, quote or
  claim that is not already on the site and was not supplied by the owner;
- any email address, phone number, street address, new form, analytics or
  tracking code, cookie, third-party embed, or `<script>` other than JSON-LD
  blocks and the Turnstile script on `public/contact.html`;
- any price, fee, rate, client or prospect name, or identifiable property;
- anything that looks like a password, API key or token;
- gold text on a white or alabaster background, new colors, or new fonts;
- a new page missing its sitemap entry, canonical link, meta description, icon
  links or Open Graph tags;
- links ending in `.html`, or paths in `public/404.html` that do not start
  with `/`;
- skipped heading levels, missing `alt` text, or removed focus outlines.
