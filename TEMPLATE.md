# Using this template

This is the plugin template. It ships a working demo plugin (`template-demo`) so you can see every moving part. Delete this file once your plugin is set up. `npm run setup` does that for you.

## What each folder is

| Path           | Purpose                                                                                      |
| -------------- | -------------------------------------------------------------------------------------------- |
| `src/`         | Plugin source: `main.ts`, `settings.ts`, `modals.ts`.                                        |
| `src/core/`    | Reusable helpers: protected regions of Markdown and the per-note opt-out.                    |
| `src/i18n/`    | `en.ts` plus the typed `t()` helper. Every user-visible string goes through it.              |
| `src/example/` | The sample feature. Delete it when you start your own.                                       |
| `tests/`       | Vitest tests.                                                                                |
| `website/`     | The only place user docs are written. `website/docs/` opens as an Obsidian vault.            |
| `docs/`        | Internal specs and plans. Never synced to the website.                                       |
| `scripts/`     | Project scripts, such as `setup.mjs`.                                                        |
| `.github/`     | Thin caller workflows, Dependabot config, issue and PR templates, and the release checklist. |
| `README.md`    | Generated from `website/docs/` by `npm run readme`. Do not edit it by hand.                  |

## Setup steps

1. Click "Use this template" on both the plugin template and the website template, or use `gh repo create --template`.
2. In each repository, run `npm install && npm run setup`. It asks for the plugin id, name, description, author, author URL, website repository, optional domain and licence (default GPL-3.0). It replaces the placeholders, clears the demo state (`src/generated/`, `versions.json`, changelog entries, `CNAME`, the demo showcase), deletes `TEMPLATE.md` and regenerates the README.
3. Create a fine-grained token limited to the website repository with Contents read and write. Save it as the plugin secret `WEBSITE_SYNC_TOKEN`, and set the plugin variable `WEBSITE_REPO` to `owner/website-repo`. Setup prints the `gh` commands.
4. In the website repository, open Settings, then Pages, and set Source to GitHub Actions.
5. Edit `site.config.json` in the website repository and add your logo.
6. In the plugin repository, open Settings, then General, and turn on "Allow auto-merge". Then add a branch ruleset (or branch protection rule) for `main` that requires the status check `checks / checks` (the `checks` job of `ci.yml`, which calls the shared `plugin-checks.yml`). Dependabot auto-merge needs both: without "Allow auto-merge", `gh pr merge --auto` fails, and without the required check a pull request can merge before CI finishes. Run CI once first so the check name appears in the picker.
7. For the first release only, submit the plugin to [obsidianmd/obsidian-releases](https://github.com/obsidianmd/obsidian-releases). The README explains how.

Until `WEBSITE_REPO` and `WEBSITE_SYNC_TOKEN` exist, the sync workflow skips with a warning and stays green.

## Deleting the example feature

1. Delete the `src/example/` folder.
2. Remove its imports and registration from `src/main.ts` (the command and the ribbon icon), its settings toggle from `src/settings.ts`, its modal from `src/modals.ts`, and its strings from `src/i18n/en.ts`.
3. Delete the tests that cover it, and the demo pages in `website/docs/` and `website/showcase.json`.
4. Run `npm run knip`, `npm run lint` and `npm test` to catch anything left behind.

## Settings API

The settings tab implements `getSettingDefinitions()` (Obsidian 1.13+), with `display()` as the fallback for older apps. If you raise `minAppVersion` to 1.13 or later, delete `display()`.

## Cleaning up events and timers

Register everything through the plugin so Obsidian removes it on unload:

<!-- prettier-ignore -->
```ts
import { Plugin } from 'obsidian';

export default class MyPlugin extends Plugin {
  async onload() {
    // DOM events on any element or the document: removed on unload.
    this.registerDomEvent(document, 'click', (evt: MouseEvent) => {
      console.debug('clicked', evt.target);
    });

    // Intervals: cleared on unload. Use window.setInterval so the id is a number.
    this.registerInterval(
      window.setInterval(
        () => {
          console.debug('tick');
        },
        5 * 60 * 1000,
      ),
    );
  }
}
```

Replace the `console.debug` calls with real work before you ship.

## Opting out of a shared workflow

The files in `.github/workflows/` are thin callers of reusable workflows in `keep-iterating/obsidian-plugin-workflows`. To opt out of one:

- Delete the caller file (for example `.github/workflows/security.yml`) to stop running it.
- Or replace its `uses:` line with your own steps, copying the workflow from the workflows repository, and edit freely.
- To change behaviour without leaving, use the workflow's inputs (`node-version`, `run-tests`) under `with:`.
- To pin a known version, change `@main` or `@v1` to a full tag such as `@v1.0.0`.

If you delete `sync-website.yml`, your docs are no longer pushed to a website on release.

## Credits

- Scaffolded from the official [Obsidian sample plugin](https://github.com/obsidianmd/obsidian-sample-plugin) (0BSD).
- `AGENTS.md` rules are adapted from [obsidian-dev-skills](https://github.com/davidvkimball/obsidian-dev-skills) (MIT).
