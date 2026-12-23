import { spawnSync } from 'node:child_process';
import {
	existsSync,
	mkdirSync,
	readdirSync,
	readFileSync,
	rmSync,
	writeFileSync,
} from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const templateRoot = join(here, '..');

const LICENSES = ['GPL-3.0-only', 'MIT', '0BSD'];
const SKIPPED_DIRS = new Set(['node_modules', '.git']);

/**
 * @param {string} id
 * @returns {string | null} an error message, or null when the id is valid
 */
export function validateId(id) {
	if (!id) return 'The id cannot be empty.';
	if (id.toLowerCase().includes('obsidian')) {
		return 'The id must not contain "obsidian".';
	}
	if (!/^[a-z0-9-]+$/.test(id)) {
		return 'The id may only contain lowercase letters, digits and hyphens.';
	}
	return null;
}

/** @param {string} id e.g. tidy-links -> TidyLinks */
export function pascalCase(id) {
	return id
		.split('-')
		.filter(Boolean)
		.map((part) => part[0].toUpperCase() + part.slice(1))
		.join('');
}

const readJson = (path) => JSON.parse(readFileSync(path, 'utf8'));
const writeJson = (path, data) =>
	writeFileSync(path, JSON.stringify(data, null, '\t') + '\n');

function* walkFiles(dir) {
	if (!existsSync(dir)) return;
	for (const entry of readdirSync(dir, { withFileTypes: true })) {
		if (SKIPPED_DIRS.has(entry.name)) continue;
		const full = join(dir, entry.name);
		if (entry.isDirectory()) yield* walkFiles(full);
		else yield full;
	}
}

function replaceInFile(file, replacements) {
	const buf = readFileSync(file);
	if (buf.includes(0)) return; // binary
	const before = buf.toString('utf8');
	let after = before;
	for (const [from, to] of replacements) after = after.split(from).join(to);
	if (after !== before) writeFileSync(file, after);
}

function writeLicense(root, answers) {
	if (!LICENSES.includes(answers.license)) {
		throw new Error(`Unknown license: ${answers.license}`);
	}
	const text = readFileSync(
		join(here, 'licenses', `${answers.license}.txt`),
		'utf8',
	)
		.replaceAll('{{year}}', String(new Date().getFullYear()))
		.replaceAll('{{author}}', answers.author);
	writeFileSync(join(root, 'LICENSE'), text);
}

function resetChangelog(root) {
	const file = join(root, 'CHANGELOG.md');
	const text = readFileSync(file, 'utf8');
	const at = text.indexOf('## [Unreleased]');
	if (at === -1) throw new Error('CHANGELOG.md has no [Unreleased] section');
	writeFileSync(file, text.slice(0, at) + '## [Unreleased]\n');
}

/**
 * Turn the template into a new plugin, in place.
 * @param {string} root repository root to rewrite
 * @param {{ id: string, name: string, description: string, author: string,
 *   authorUrl: string, owner: string, repo: string, websiteRepo: string,
 *   websiteUrl: string, license: 'GPL-3.0-only' | 'MIT' | '0BSD' }} answers
 */
export function applySetup(root, answers) {
	const idError = validateId(answers.id);
	if (idError) throw new Error(idError);

	const manifestPath = join(root, 'manifest.json');
	const manifest = readJson(manifestPath);
	Object.assign(manifest, {
		id: answers.id,
		name: answers.name,
		version: '0.0.0',
		description: answers.description,
		author: answers.author,
		authorUrl: answers.authorUrl,
	});
	writeJson(manifestPath, manifest);

	const repoUrl = `https://github.com/${answers.owner}/${answers.repo}`;
	const pkgPath = join(root, 'package.json');
	const pkg = readJson(pkgPath);
	Object.assign(pkg, {
		name: answers.id,
		version: '0.0.0',
		description: answers.description,
		license: answers.license,
		repository: repoUrl,
	});
	writeJson(pkgPath, pkg);

	const lockPath = join(root, 'package-lock.json');
	if (existsSync(lockPath)) {
		const lock = readJson(lockPath);
		lock.name = answers.id;
		lock.version = '0.0.0';
		if (lock.packages?.['']) {
			lock.packages[''].name = answers.id;
			lock.packages[''].version = '0.0.0';
			lock.packages[''].license = answers.license;
		}
		writeJson(lockPath, lock);
	}

	mkdirSync(join(root, 'website'), { recursive: true });
	writeJson(join(root, 'website', 'website.json'), {
		url: answers.websiteUrl.replace(/\/+$/, ''),
	});
	mkdirSync(join(root, '.github'), { recursive: true });
	writeFileSync(
		join(root, '.github', 'FUNDING.yml'),
		`github: [${answers.owner}]\n`,
	);
	writeLicense(root, answers);
	// Template-only files: the new plugin has no use for them, and its own
	// `npm test` must not depend on files setup deletes.
	rmSync(join(root, 'tests', 'setup.test.ts'), { force: true });

	const replacements = [
		['Template Demo', answers.name],
		['TemplateDemo', pascalCase(answers.id)],
		['template-demo', answers.id],
	];
	const targets = [
		...walkFiles(join(root, 'src')),
		...walkFiles(join(root, 'tests')),
		...walkFiles(join(root, 'website')),
		join(root, 'styles.css'),
	];
	for (const file of targets) {
		if (!existsSync(file)) continue;
		replaceInFile(file, replacements);
	}

	const contributing = join(root, 'CONTRIBUTING.md');
	if (existsSync(contributing)) {
		replaceInFile(contributing, [
			[
				'project licence (GPL-3.0)',
				`project licence (${answers.license})`,
			],
		]);
	}

	writeJson(join(root, 'versions.json'), {});
	resetChangelog(root);
	rmSync(join(root, 'TEMPLATE.md'), { force: true });
	regenerateReadme(root);
	removeSetupScripts(root);
}

// Run last: when root is the template itself, this deletes the running script.
// Node has already loaded it, so that is safe. changelog.mjs stays: version-bump uses it.
function removeSetupScripts(root) {
	const pkgPath = join(root, 'package.json');
	const pkg = readJson(pkgPath);
	delete pkg.scripts?.setup;
	writeJson(pkgPath, pkg);
	for (const rel of ['setup.mjs', 'setup-lib.mjs', 'licenses']) {
		rmSync(join(root, 'scripts', rel), { recursive: true, force: true });
	}
}

function regenerateReadme(root) {
	const bin = join(
		templateRoot,
		'node_modules',
		'obsidian-plugin-workflows',
		'bin',
		'opw.mjs',
	);
	const result = spawnSync(process.execPath, [bin, 'readme'], {
		cwd: root,
		encoding: 'utf8',
	});
	if (result.status !== 0) {
		throw new Error(
			`Could not regenerate the README: ${result.stdout}${result.stderr}`,
		);
	}
}

export { LICENSES };
