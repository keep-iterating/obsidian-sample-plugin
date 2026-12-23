# Contributing

Thanks for helping. Bug reports, ideas and pull requests are welcome.

## Reporting bugs and suggesting features

Open an issue and fill in the template. Include your Obsidian version, plugin version and platform. For security problems, see [SECURITY.md](SECURITY.md) instead.

## Development setup

1. Fork and clone the repository.
2. Use the Node version in `.nvmrc`, then run `npm ci`.
3. Run `npm run dev` to build in watch mode. Copy or symlink `main.js`, `manifest.json` and `styles.css` into `<vault>/.obsidian/plugins/<plugin-id>/` of a test vault.

## Before you open a pull request

- `npm test`, `npm run lint`, `npm run format:check`, `npm run lint:md` and `npm run build` all pass.
- User docs are updated in `website/docs/`.
- `CHANGELOG.md` has an entry under `## [Unreleased]`.
- The README is regenerated with `npm run readme`. Do not edit `README.md` by hand.

Read [AGENTS.md](AGENTS.md) for the code rules. They apply to people as well as AI agents.

## Licence

By contributing you agree that your contribution is licensed under the project licence (GPL-3.0).

## Credits

- Scaffolded from the official [Obsidian sample plugin](https://github.com/obsidianmd/obsidian-sample-plugin) (0BSD).
- `AGENTS.md` rules are adapted from [obsidian-dev-skills](https://github.com/davidvkimball/obsidian-dev-skills) (MIT).
