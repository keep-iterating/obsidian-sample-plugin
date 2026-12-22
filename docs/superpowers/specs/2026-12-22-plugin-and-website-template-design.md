# Obsidian Plugin + Website Template — Design

Date: 2026-12-22
Owner: `keep-iterating`
Repos:
- `keep-iterating/obsidian-plugin-workflows` — shared, versioned plumbing (new)
- `keep-iterating/obsidian-sample-plugin` — plugin template
- `keep-iterating/obsidian-sample-plugin-website` — website template

Best-practice source: [plan.md](../../../plan.md). Prior art examined: Johan Sanneblad (`johansan/notebook-navigator`, `johansan/better-paste`) as the **primary** reference; David V. Kimball (`davidvkimball/obsidian-dev-skills`, `obsidian-sample-plugin-plus`, `obsidian-bases-cms`, Vault CMS repos) for selected ideas.

## 1. Intent

A reusable kit for starting many Obsidian plugins. Each new plugin = "Use this template" on the plugin and website templates, one setup command, one token — then write the feature. Build, quality checks, security, release, docs and website deploy already work.

- **Plugin repo** holds the code for whatever the plugin does, plus its user docs.
- **Website repo** is the plugin's marketing and documentation site.
- **Publishing a plugin release updates the website automatically** with that release's docs, changelog, showcase and metadata.
- **Shared plumbing** lives once in a workflows repo, so a fix reaches every plugin without editing each one.

## 2. Goals, non-goals, anti-goals

**Goals**
- Templates build, check and deploy green out of the box, before any feature exists.
- User docs are written in one place (plugin repo) and reviewed in the same PR as the code.
- A published release updates the live site with no manual steps.
- Plumbing improvements reach all plugins via versioned shared workflows; each plugin can pin or opt out.
- Plugins pass the Obsidian community scorecard and Johan-level quality/security checks by default.
- plan.md's practices: local-first, zero telemetry, protected code/frontmatter, lifecycle via `register*`, Obsidian CSS variables, localisable strings, version sync, attested releases.

**Non-goals (v1)**
- Translations beyond English (structure + checks ship; languages don't).
- A translated website.
- Preview deploys of the website.
- A shared website theme package (structure is copied; differences driven by config).
- Automating submission to `obsidianmd/obsidian-releases` (documented manual step).
- Supporting pnpm/yarn in the shared workflows (npm only).

**Anti-goals**
- The website shows features users can't install yet.
- Docs hand-edited in two places that drift.
- Synced files edited in the website repo and silently overwritten.
- Templates so tied to one plugin that the second plugin needs surgery.
- Plumbing copied into every repo and drifting (as seen in David's fleet).
- Any telemetry, analytics or third-party tracking on plugin or website.

## 3. Decisions (made with the user)

| Topic | Decision |
|---|---|
| Repos | Plugin template + website template (copied per plugin) + shared workflows repo (referenced, never copied) |
| Where docs live | Only in the plugin repo (`website/`); the site holds a generated copy |
| When the site updates | On a **published, non-pre-release** GitHub release |
| How content reaches the site | **Plugin pushes to website** (Approach A) |
| Shared workflows location | **Own repo**: `obsidian-plugin-workflows`, tagged `v1`, `v1.x.y`, `v2` |
| Templates | **Live demo**: real sample release; live site |
| Hosting | **GitHub Pages** (no deploy secrets needed) |
| README | **Generated from `website/docs/`**, regenerated on each PR; CI fails if stale |
| Default licence | **GPL-3.0** for new plugins (setup also offers MIT, 0BSD) |
| Translations | English only; i18n structure + locale checks ready |
| Package manager | npm |
| Reference weighting | Johan first; David's good ideas adopted |

### Approaches considered

**Content to site**
- **A. Plugin pushes to website (chosen).** Simple to reason about and debug; website repo shows exactly what's live; site builds standalone. Costs one token.
- B. Website pulls a release asset. No committed copies, but the site can't build without the plugin repo; harder to preview/debug; still needs a token.
- C. Monorepo. Rejected: user wants separate repos.

**Plumbing**
- **Shared, versioned reusable workflows in their own repo (chosen).** One fix reaches all plugins; templates stay pure starter kits; tags mean only "plumbing changed". Cost: a third repo that must stay public and permanent.
- Shared workflows inside the plugin template. No extra repo, but every copy inherits files setup must delete, and template/plumbing share one version history.
- Copy everything per repo (Johan's and David's current practice). Simplest, but drifts — David needed a fleet-audit script; his `bases-cms` pins `eslint-plugin-obsidianmd` 0.4.1 vs 0.6.0 current.

**Hosting**
- **GitHub Pages (chosen).** Zero secrets, one vendor, enough for a docs site; Johan's main plugin sites use it.
- Cloudflare. Faster, PR previews, redirects — but an extra account and two secrets per site. Switchable later via a `v2` of the deploy workflow.

**README**
- **Generated on each PR (chosen).** Simple; CI enforces freshness. Trade-off: Obsidian's browser reads README from `main`, so it can briefly describe merged-but-unreleased features (the website never does).
- Generated on release with a bot commit to `main`. Always release-accurate, but fights branch protection and needs another token.

## 4. Constraints

- `GITHUB_TOKEN` can't write to another repo → plugin repo needs a fine-grained token for the website repo.
- Releases created by `GITHUB_TOKEN` don't trigger other workflows; a human publishing the draft fires `release: published` — the intended trigger.
- Reusable workflows must live in a **public** repo to be called from other repos' public workflows, and are referenced as `owner/repo/.github/workflows/<file>@<ref>`.
- Obsidian rules: plugin ID without "obsidian"; release assets `main.js`, `manifest.json`, `styles.css`; tags without `v` (`.npmrc` `tag-version-prefix=""`); the community browser shows the README from the default branch.
- Base the build setup on the current `obsidianmd/obsidian-sample-plugin`.
- Licences: David's material is MIT and Obsidian's sample is 0BSD — both usable in GPL-3.0 plugins with attribution.

## 5. Design

### 5.1 Layout

```
keep-iterating/
├── obsidian-plugin-workflows/          SHARED PLUMBING — MIT, tagged v1 / v1.x.y / v2
│   ├── .github/workflows/
│   │   ├── plugin-checks.yml           quality, security and scorecard checks (PRs + main)
│   │   ├── plugin-release.yml          readiness → build → attest → draft release
│   │   ├── website-sync.yml            on release published: push payload → site repo
│   │   ├── website-checks.yml          site PR checks: build, link check, payload schema
│   │   ├── website-deploy.yml          build Astro → GitHub Pages
│   │   └── self-test.yml               tests this repo before tagging
│   ├── scripts/
│   │   ├── scorecard/                  one check per scorecard rule
│   │   ├── generate-readme.mjs         website/docs → README.md
│   │   ├── sync-website.mjs            builds the site payload
│   │   ├── release-notes.mjs           CHANGELOG section → release notes
│   │   ├── check-locales.mjs           locale keys match English; no unused strings
│   │   └── check-links.mjs
│   ├── schemas/                        plugin.schema.json, showcase.schema.json
│   ├── tests/
│   ├── CHANGELOG.md, README.md (how to call each workflow + inputs), LICENSE (+ credits)
│
├── obsidian-sample-plugin/             PLUGIN TEMPLATE — copied once per plugin
│   ├── .github/
│   │   ├── workflows/                  ci.yml, release.yml, sync-website.yml — thin callers @v1
│   │   │                               (+ codeql.yml, dependabot-auto-merge.yml if they can't be reusable)
│   │   ├── dependabot.yml
│   │   ├── ISSUE_TEMPLATE/  PULL_REQUEST_TEMPLATE.md  FUNDING.yml  RELEASE_CHECKLIST.md
│   ├── src/
│   │   ├── main.ts  settings.ts  modals.ts
│   │   ├── i18n/                       en.ts + typed t() helper
│   │   ├── core/                       protected-regions.ts, note-opt-out.ts
│   │   └── example/                    sample feature — delete when starting
│   ├── tests/                          Vitest
│   ├── website/                        ONLY place user docs are written; synced on release
│   │   ├── docs/                       index.md, *.md, images/, minimal .obsidian/ (open as vault)
│   │   └── showcase.json
│   ├── docs/                           internal specs/plans — never synced
│   ├── scripts/setup.mjs
│   ├── README.md                       GENERATED from website/docs (do not edit)
│   ├── CHANGELOG.md  manifest.json  versions.json  version-bump.mjs
│   ├── esbuild.config.mjs  eslint.config.mts  tsconfig.json  vitest.config.ts
│   ├── .prettierrc.json  .markdownlint.yaml  stylelint.config.mjs  knip.json
│   ├── package.json  package-lock.json  styles.css
│   ├── .editorconfig  .gitignore  .npmrc  .nvmrc
│   ├── AGENTS.md  CONTRIBUTING.md  SECURITY.md  LICENSE (GPL-3.0)
│   └── TEMPLATE.md                     template how-to; setup deletes it
│
└── obsidian-sample-plugin-website/     WEBSITE TEMPLATE — copied once per plugin
    ├── .github/workflows/              deploy.yml, ci.yml — thin callers @v1
    ├── src/
    │   ├── generated/                  OWNED BY SYNC — never edit (README marker inside)
    │   │   ├── docs/  changelog.md  plugin.json  showcase.json
    │   ├── pages/index.astro           landing page
    │   ├── components/                 Header, Footer, Showcase, InstallButton
    │   └── styles/
    ├── public/                         fonts/ (self-hosted), llms.txt, logo, og image
    ├── site.config.json                colours, domain, links, taglines
    ├── astro.config.mjs                Astro + Starlight
    ├── scripts/setup.mjs
    ├── package.json  package-lock.json
    └── AGENTS.md  README.md
```

**Ownership rule.** Every path has one owner. Sync owns `src/generated/` in the website (replaced wholesale each sync). The website owns everything else there. The plugin owns everything in its repo; `README.md` is generated but committed.

### 5.2 Shared workflows (`obsidian-plugin-workflows`)

Called from thin per-repo workflows, e.g.:

```yaml
on: { push: { tags: ["*"] }, workflow_dispatch: {} }
jobs:
  release:
    uses: keep-iterating/obsidian-plugin-workflows/.github/workflows/plugin-release.yml@v1
    secrets: inherit
```

**Inputs** (kept small): `node-version` (default from `.nvmrc`), `run-tests` (default true), `extra-release-assets`, `website-repo` (sync only). Anything else, a plugin adds as its own job.

**plugin-checks.yml** — PRs and `main`. Runs the plugin's own npm scripts so a plugin can change what each step does:
- Install with `npm ci`; `npm run format:check` (Prettier); `npm run lint` (ESLint + `eslint-plugin-obsidianmd`), and again against `eslint-plugin-obsidianmd@latest` because the scorecard uses latest; `tsc --noEmit`; `npm test` (Vitest); `npm run build`.
- markdownlint on `website/docs` and repo docs; stylelint on CSS; knip (unused code/deps).
- Locale checks: every locale has the same keys as `en`; no unused strings. Unused-CSS check. [Johan]
- **Generated files up to date**: regenerate README (and anything else generated) and fail on `git diff --exit-code`. [Johan]
- **Scorecard checks** [David]: hygiene files (`README.md`, `LICENSE`, `CONTRIBUTING.md`, manifest `description`); production `main.js` has no sourcemap and builds reproducibly from the lockfile; `eslint-disable` comments carry a reason; CSS has no duplicate selectors, `!important`, `:has()`, or global Obsidian UI overrides; manifest `name` not all caps, `id` without "obsidian", semver version; TypeScript `lib` covers APIs used; on `main`, warn if the manifest version has no release.
- Docs: links resolve; `showcase.json` matches schema.
- Security [Johan]: dependency review on PRs. CodeQL and OpenSSF Scorecard run on schedule/main (as reusable workflows if GitHub allows; otherwise thin template files kept minimal).

**plugin-release.yml** — tag push + manual `workflow_dispatch` recovery [David]:
- Run the checks; read version from `manifest.json` and require tag == version [David]; build; attest `main.js`, `manifest.json`, `styles.css`; create a **draft** release with notes from that version's `CHANGELOG.md` section and a link to `RELEASE_CHECKLIST.md`. Idempotent: if the release exists, re-upload assets with `--clobber` [David].

**website-sync.yml** — `release: published`, skipped when `prerelease` is true; plus manual `workflow_dispatch` with a `tag` input:
- Check out the plugin **at the release tag**; run `sync-website.mjs` to build the payload: `website/docs/**` (excluding `.obsidian/`), `CHANGELOG.md` → `changelog.md`, `website/showcase.json`, and `plugin.json` (id, name, description, version, minAppVersion, author, authorUrl, repo URL, release URL, funding URL from `FUNDING.yml`). Validate against schemas.
- Check out the website repo with `WEBSITE_SYNC_TOKEN`; replace `src/generated/` wholesale; commit `docs: sync from <id> <version>` to website `main`; push. No-op if unchanged.
- If `WEBSITE_REPO` or `WEBSITE_SYNC_TOKEN` is missing: skip with a visible warning (fresh plugins stay green before their site exists).

**website-checks.yml** — site PRs: `astro build`, link check, schema-validate `src/generated/`.

**website-deploy.yml** — push to `main` + manual: build and deploy via the official GitHub Pages actions (`GITHUB_TOKEN`, no secrets).

**Versioning.** `v1` moves only with backwards-compatible fixes; every change also gets an immutable `v1.x.y` tag; breaking changes go to `v2`. `self-test.yml` runs the scripts' tests and exercises each workflow against the live-demo template repos before a tag is moved. Plugins may pin `@v1.x.y` for full stability. All third-party actions inside are **pinned to commit SHAs** [Johan]; Dependabot keeps them current.

**Escape hatch.** Any plugin can replace a `uses:` line with a local copy of the workflow at any time.

### 5.3 Release → website flow

1. Feature PRs to plugin `main` include code, docs in `website/docs/`, showcase entries, and a `## [Unreleased]` line in `CHANGELOG.md`. The PR regenerates README (`npm run readme`); CI fails if it's stale.
2. `npm version patch|minor|major` → `version-bump.mjs` syncs `package.json`, `manifest.json`, `versions.json` and moves `Unreleased` under the new version heading with the date. `git push --follow-tags`.
3. `plugin-release.yml` creates a draft release.
4. Developer works through `RELEASE_CHECKLIST.md` and **publishes** the draft.
5. `website-sync.yml` pushes the payload to the website repo.
6. `website-deploy.yml` publishes the site to GitHub Pages.

Website-only changes (design, copy) deploy via a normal push to website `main`.

### 5.4 Generated README

`generate-readme.mjs` builds `README.md` from `website/docs/` pages whose frontmatter has `readme: true`, ordered by a `readme_order` field (default: `index.md` first). It prepends name, description and install instructions (including the `obsidian://show-plugin?id=…` link and a link to the website), appends licence and funding links, and rewrites relative links/images so they work on GitHub and in Obsidian's plugin browser. The file starts with a "generated — edit website/docs" comment. Known trade-off: the browser reads README from `main`, so it can show merged-but-unreleased content; the website never does.

### 5.5 Plugin template contents

- From plan.md §4: settings via `loadData()` merged with defaults; ribbon icon, command, settings tab, `registerDomEvent`, `registerInterval`; Obsidian CSS variables only in `styles.css`.
- `src/core/protected-regions.ts`: yields editable segments of Markdown, leaving YAML frontmatter, fenced code and inline code byte-for-byte untouched. Unit-tested.
- `src/core/note-opt-out.ts`: frontmatter `<plugin-id>: false` skips processing for that note. No force-enable (`true`) override — it would run processing the user switched off globally, against plan.md's "never modify unprompted".
- `src/i18n/`: `en.ts` + typed `t(key)`; all user-visible strings go through it. New language = new file; CI checks keys.
- `src/example/`: a small command using both helpers, a settings toggle and a modal. `TEMPLATE.md` explains deleting it.
- No network calls; zero telemetry stated in README and AGENTS.md.
- esbuild: inline sourcemap in dev only; none in production.
- Licence GPL-3.0 by default; credits for Obsidian sample (0BSD) and obsidian-dev-skills (MIT) where material is adapted.
- `AGENTS.md` rules (adapted from obsidian-dev-skills, MIT, copied as text — not installed as a dependency): user docs in `website/` and changelog updated in the same PR; README is generated; never rename a released command ID; since Obsidian 1.13 settings open in their own window — target `this.app.workspace.containerEl.ownerDocument` for UI changes from settings; sentence case; `createDiv`/`createSpan`/`createEl`, never `innerHTML`/`outerHTML`/`insertAdjacentHTML`; `register*` for cleanup; no global `app`; no stray `console.log`; no network without user-facing reason and disclosure; fix lint at the root.
- `RELEASE_CHECKLIST.md`: test on Windows/macOS/Linux (and Android/iOS unless desktop-only); developer policies read; disclosures if any network use; docs and showcase updated.
- `website/docs/` opens as an Obsidian vault (minimal committed `.obsidian/`, workspace files gitignored, excluded from sync). [David]

### 5.6 Website template contents

- Astro + Starlight; static output; GitHub Pages.
- Landing page per plan.md §2.4: nav (Features, Showcase, Install, Docs, Sponsor), install button `obsidian://show-plugin?id=<id>`, showcase grid from `showcase.json`, version and "what's new" from `plugin.json`/changelog, community footer from `site.config.json`.
- Docs pages and changelog from `src/generated/`.
- Branding via `site.config.json` (colours, logo, domain, links, taglines); neutral default theme.
- Self-hosted fonts, no third-party requests; `llms.txt`; no analytics. [David]
- Custom domain optional (`site.config.json` → `CNAME`); otherwise `<owner>.github.io/<repo>` with the correct Astro `base`.

### 5.7 New plugin setup

1. "Use this template" on both templates (or `gh repo create --template`).
2. In each: `npm install && npm run setup` — asks plugin id, name, description, author, author URL, website repo, optional domain, licence (default GPL-3.0); replaces placeholders; clears demo state (`src/generated/`, `versions.json`, changelog entries, `CNAME`, demo showcase); deletes `TEMPLATE.md`; regenerates README.
3. Create a fine-grained token (website repo only, Contents read/write) → plugin secret `WEBSITE_SYNC_TOKEN`; set variable `WEBSITE_REPO`. Setup prints the `gh` commands.
4. Website repo: Settings → Pages → Source: GitHub Actions.
5. Edit `site.config.json`, add logo.
6. First release only: submit to `obsidianmd/obsidian-releases` (README explains).

### 5.8 Live demo

The template repos are a working demo: the plugin template makes real sample releases, and the website template is live on GitHub Pages with synced docs. `self-test.yml` in the workflows repo uses them to prove changes before tags move.

### 5.9 plan.md updates (part of this work)

- Reword the "dual-repository" claim as our standard (Johan's site sources aren't public).
- Replace `bp:` with `<plugin-id>:`; drop force-enable.
- Licences: GPL-3.0 default; MIT and 0BSD allowed.
- Add the shared workflows repo, generated README, GitHub Pages, and the scorecard/security checks.

## 6. Left to the builder

- Starlight content config for `src/generated/docs` (ownership rule must hold).
- Exact schemas (`showcase.json`: at least title, description, before, after, optional language).
- Landing page visual design within §5.6.
- Which checks can be reusable workflows vs. must be thin template files (CodeQL, Dependabot auto-merge, Scorecard have GitHub constraints) — minimise template copies.
- How `version-bump.mjs` edits `CHANGELOG.md`.
- Sync commit/push mechanics; README generator details beyond §5.4.
- Order of building the three repos.
