import obsidianmd from 'eslint-plugin-obsidianmd';
import js from '@eslint/js';
import globals from 'globals';
import tseslint from 'typescript-eslint';
import { globalIgnores, defineConfig } from 'eslint/config';

export default defineConfig(
	globalIgnores([
		'node_modules',
		'dist',
		'esbuild.config.mjs',
		'stylelint.config.mjs',
		'versions.json',
		'main.js',
		'package.json',
		'package-lock.json',
		'tsconfig.json',
		'knip.json',
		'.prettierrc.json',
		'docs/superpowers',
		'.superpowers',
		'website',
	]),
	{
		languageOptions: {
			globals: {
				...globals.browser,
			},
			parserOptions: {
				projectService: {
					allowDefaultProject: [
						'eslint.config.mts',
						'manifest.json',
						'vitest.config.ts',
					],
				},
				tsconfigRootDir: import.meta.dirname,
				extraFileExtensions: ['.json'],
			},
		},
	},
	...obsidianmd.configs.recommended,
	{
		// Plain Node scripts: the obsidianmd config is type-aware, so turn it off here.
		files: ['scripts/**/*.mjs', 'version-bump.mjs'],
		extends: [js.configs.recommended, tseslint.configs.disableTypeChecked],
		languageOptions: {
			globals: { ...globals.node },
		},
	},
);
