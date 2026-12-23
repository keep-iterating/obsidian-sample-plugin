import {
	cpSync,
	existsSync,
	mkdtempSync,
	readFileSync,
	readdirSync,
	rmSync,
} from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { applySetup, pascalCase, validateId } from '../scripts/setup-lib.mjs';

// Built from parts so setup never rewrites this file's placeholders.
const DEMO_ID = ['template', 'demo'].join('-');
const DEMO_NAME = ['Template', 'Demo'].join(' ');
const DEMO_CLASS = ['Template', 'Demo'].join('');
const COPIED = [
	'manifest.json',
	'package.json',
	'src',
	'tests',
	'website',
	'CHANGELOG.md',
	'CONTRIBUTING.md',
	'versions.json',
	'TEMPLATE.md',
	'scripts',
	'styles.css',
	'.github/FUNDING.yml',
];

const answers = {
	id: 'tidy-links',
	name: 'Tidy Links',
	description: 'Keeps links tidy.',
	author: 'Jane Doe',
	authorUrl: 'https://github.com/jane',
	owner: 'jane',
	repo: 'tidy-links',
	websiteRepo: 'tidy-links-website',
	websiteUrl: 'https://jane.github.io/tidy-links-website/',
	license: 'MIT' as const,
};

const repoRoot = join(import.meta.dirname, '..');
let dir: string;

function* files(d: string): Generator<string> {
	for (const e of readdirSync(d, { withFileTypes: true })) {
		const p = join(d, e.name);
		if (e.isDirectory()) yield* files(p);
		else yield p;
	}
}

beforeEach(() => {
	dir = mkdtempSync(join(tmpdir(), 'setup-test-'));
	for (const rel of COPIED) {
		cpSync(join(repoRoot, rel), join(dir, rel), { recursive: true });
	}
});
afterEach(() => rmSync(dir, { recursive: true, force: true }));

describe('applySetup', () => {
	it('turns the demo into the new plugin', () => {
		applySetup(dir, answers);

		const manifest = JSON.parse(
			readFileSync(join(dir, 'manifest.json'), 'utf8'),
		) as Record<string, unknown>;
		expect(manifest).toMatchObject({
			id: 'tidy-links',
			name: 'Tidy Links',
			version: '0.0.0',
			author: 'Jane Doe',
			authorUrl: 'https://github.com/jane',
		});
		const pkg = JSON.parse(
			readFileSync(join(dir, 'package.json'), 'utf8'),
		) as Record<string, unknown>;
		expect(pkg).toMatchObject({
			name: 'tidy-links',
			license: 'MIT',
			repository: 'https://github.com/jane/tidy-links',
		});

		for (const rel of ['src', 'tests', 'website', 'styles.css']) {
			const path = join(dir, rel);
			for (const file of rel === 'styles.css' ? [path] : files(path)) {
				const text = readFileSync(file, 'utf8');
				expect(text, file).not.toContain(DEMO_ID);
				expect(text, file).not.toContain(DEMO_NAME);
				expect(text, file).not.toContain(DEMO_CLASS);
			}
		}
		expect(
			readFileSync(join(dir, 'website/docs/opt-out.md'), 'utf8'),
		).toContain('tidy-links: false');

		expect(existsSync(join(dir, 'TEMPLATE.md'))).toBe(false);
		expect(
			JSON.parse(readFileSync(join(dir, 'versions.json'), 'utf8')),
		).toEqual({});
		expect(
			JSON.parse(readFileSync(join(dir, 'website/website.json'), 'utf8')),
		).toEqual({
			url: 'https://jane.github.io/tidy-links-website',
		});
		expect(readFileSync(join(dir, '.github/FUNDING.yml'), 'utf8')).toBe(
			'github: [jane]\n',
		);
		const license = readFileSync(join(dir, 'LICENSE'), 'utf8');
		expect(license.startsWith('MIT License')).toBe(true);
		expect(license).toContain(
			`Copyright (c) ${new Date().getFullYear()} Jane Doe`,
		);
		expect(readFileSync(join(dir, 'CONTRIBUTING.md'), 'utf8')).toContain(
			'Credits',
		);
	});

	it('removes template-only files and the setup script', () => {
		applySetup(dir, answers);
		expect(existsSync(join(dir, 'tests/setup.test.ts'))).toBe(false);
		expect(existsSync(join(dir, 'scripts/setup.mjs'))).toBe(false);
		expect(existsSync(join(dir, 'scripts/setup-lib.mjs'))).toBe(false);
		expect(existsSync(join(dir, 'scripts/licenses'))).toBe(false);
		expect(existsSync(join(dir, 'scripts/changelog.mjs'))).toBe(true);
		const pkg = JSON.parse(
			readFileSync(join(dir, 'package.json'), 'utf8'),
		) as { scripts: Record<string, string> };
		expect(pkg.scripts.setup).toBeUndefined();
	});

	it('resets the changelog to an empty Unreleased section', () => {
		applySetup(dir, answers);
		const changelog = readFileSync(join(dir, 'CHANGELOG.md'), 'utf8');
		expect(changelog).toContain('# Changelog');
		expect(changelog.endsWith('## [Unreleased]\n')).toBe(true);
	});

	it('regenerates the README for the new plugin', () => {
		applySetup(dir, answers);
		const readme = readFileSync(join(dir, 'README.md'), 'utf8');
		expect(readme).toContain('# Tidy Links');
		expect(readme).toContain('obsidian://show-plugin?id=tidy-links');
		expect(readme).toContain('https://jane.github.io/tidy-links-website');
		expect(readme).toContain('https://github.com/sponsors/jane');
	});

	it('writes the other bundled licenses', () => {
		applySetup(dir, { ...answers, license: '0BSD' });
		expect(readFileSync(join(dir, 'LICENSE'), 'utf8')).toMatch(
			/^BSD Zero Clause License/,
		);
	});

	it('writes the GPL text by default', () => {
		applySetup(dir, { ...answers, license: 'GPL-3.0-only' });
		expect(readFileSync(join(dir, 'LICENSE'), 'utf8')).toContain(
			'GNU GENERAL PUBLIC LICENSE',
		);
	});

	it('rejects an invalid id before touching anything', () => {
		expect(() =>
			applySetup(dir, { ...answers, id: 'obsidian-x' }),
		).toThrow();
		expect(existsSync(join(dir, 'TEMPLATE.md'))).toBe(true);
	});
});

describe('validateId', () => {
	it('rejects ids with obsidian, bad characters or nothing', () => {
		expect(validateId('obsidian-x')).not.toBeNull();
		expect(validateId('My_Plugin')).not.toBeNull();
		expect(validateId('')).not.toBeNull();
	});
	it('accepts a normal id', () => {
		expect(validateId('tidy-links')).toBeNull();
	});
});

describe('pascalCase', () => {
	it('converts hyphenated ids', () => {
		expect(pascalCase('tidy-links')).toBe('TidyLinks');
		expect(pascalCase('x')).toBe('X');
	});
});
