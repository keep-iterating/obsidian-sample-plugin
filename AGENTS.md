# AGENTS.md

Guidance for AI coding agents and human contributors working on this Obsidian plugin. The rules are adapted from [obsidian-dev-skills](https://github.com/davidvkimball/obsidian-dev-skills) (MIT) and the Obsidian developer policies, and are copied here as text, not installed as a dependency.

## Project

- TypeScript, bundled with esbuild into `main.js`. Tests use Vitest. Lint with ESLint and `eslint-plugin-obsidianmd`.
- Use npm only. CI installs with `npm ci`. The Node version is in `.nvmrc`.
- Commands: `npm run dev`, `npm run build`, `npm test`, `npm run lint`, `npm run format`, `npm run lint:md`, `npm run knip`.
- Zero telemetry and no network calls in the plugin code, unless a feature needs one and the reason is stated to the user and disclosed in the docs.

## Docs and changelog

- User docs are written in `website/docs/` only, and updated in the same pull request as the change. They are synced to the website on release.
- `README.md` is generated from `website/docs/` by `npm run readme`. Never edit it by hand. CI fails if it is stale.
- Add a line under `## [Unreleased]` in `CHANGELOG.md` for every user-visible change.
- `docs/` holds internal specs and plans. It is never synced to the website.

## Code rules

- Never rename or remove a released command ID. Users bind hotkeys to them.
- Since Obsidian 1.13, settings open in their own window. For UI changes made from the settings tab, target `this.app.workspace.containerEl.ownerDocument`, not the global `document`.
- UI text is sentence case ("Remove extra spaces", not "Remove Extra Spaces"). All user-visible strings go through `t()` in `src/i18n/`.
- Build DOM with `createDiv`, `createSpan` and `createEl`. Never use `innerHTML`, `outerHTML` or `insertAdjacentHTML`.
- Register everything that needs cleanup with `register*` helpers (`registerEvent`, `registerDomEvent`, `registerInterval`, `addCommand`). Do not leave listeners or timers behind in `onunload`.
- Do not use the global `app`. Use `this.app`.
- No stray `console.log`. Remove debugging output before committing.
- No network access without a user-facing reason and a disclosure in the docs and README.
- Use Obsidian CSS variables in `styles.css`. No `!important`, no `:has()`, no overrides of global Obsidian UI.
- Never modify a user's notes unprompted. Processing runs only on an explicit command, and notes can opt out with `<plugin-id>: false` in frontmatter.
- Fix lint errors at the root cause. If an `eslint-disable` comment is truly needed, give it a reason.

## Releases

- `npm version patch|minor|major` syncs versions and moves `Unreleased` into a dated version heading. Then `git push --follow-tags`.
- Tags have no `v` prefix and must equal the `manifest.json` version.
- CI creates a draft release. Work through `.github/RELEASE_CHECKLIST.md`, then publish it.
