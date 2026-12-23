import { createInterface } from 'node:readline/promises';
import { stdin, stdout } from 'node:process';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { applySetup, LICENSES, validateId } from './setup-lib.mjs';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const rl = createInterface({ input: stdin, output: stdout });

async function ask(question, { fallback = '', validate } = {}) {
	for (;;) {
		const suffix = fallback ? ` (${fallback})` : '';
		const answer = (await rl.question(`${question}${suffix}: `)).trim();
		const value = answer || fallback;
		const error = validate ? validate(value) : null;
		if (!error) return value;
		console.log(error);
	}
}

try {
	console.log('Set up your new plugin. Press Enter to accept a default.\n');
	const id = await ask('Plugin id (lowercase, hyphens, no "obsidian")', {
		validate: validateId,
	});
	const name = await ask('Plugin name', { validate: requireValue });
	const description = await ask('Description', { validate: requireValue });
	const author = await ask('Author name', { validate: requireValue });
	const owner = await ask('GitHub owner (user or organisation)', {
		validate: requireValue,
	});
	const authorUrl = await ask('Author URL', {
		fallback: `https://github.com/${owner}`,
	});
	const repo = await ask('Plugin repository name', { fallback: id });
	const websiteRepo = await ask('Website repository name', {
		fallback: `${repo}-website`,
	});
	const websiteUrl = await ask(
		'Website URL (use your domain if you have one)',
		{
			fallback: `https://${owner}.github.io/${websiteRepo}`,
		},
	);
	const license = await ask(`License (${LICENSES.join(', ')})`, {
		fallback: 'GPL-3.0-only',
		validate: (v) =>
			LICENSES.includes(v) ? null : 'Pick one of the listed licenses.',
	});

	applySetup(root, {
		id,
		name,
		description,
		author,
		authorUrl,
		owner,
		repo,
		websiteRepo,
		websiteUrl,
		license,
	});

	console.log(`
Done. ${name} is set up and TEMPLATE.md is removed.

Next, connect the website sync. Create a fine-grained personal access token
limited to ${owner}/${websiteRepo} with "Contents: Read and write", then run:

  gh secret set WEBSITE_SYNC_TOKEN --repo ${owner}/${repo}
  gh variable set WEBSITE_REPO --body ${owner}/${websiteRepo} --repo ${owner}/${repo}

Until both exist, the sync workflow skips with a warning and stays green.
Remaining steps (Pages source, auto-merge, branch ruleset) are in the
setup steps of TEMPLATE.md in the template repository.`);
} finally {
	rl.close();
}

function requireValue(value) {
	return value ? null : 'This value is required.';
}
