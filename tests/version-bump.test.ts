import { describe, expect, it } from 'vitest';
import { releaseUnreleased } from '../scripts/changelog.mjs';

describe('releaseUnreleased', () => {
	it('renames Unreleased to the version and adds a fresh Unreleased above', () => {
		const out = releaseUnreleased(
			'# Changelog\n\n## [Unreleased]\n- Added x\n',
			'1.0.0',
			'2026-12-22',
		);
		expect(out).toContain(
			'## [Unreleased]\n\n## [1.0.0] - 2026-12-22\n- Added x',
		);
	});

	it('throws when there is no Unreleased section', () => {
		expect(() =>
			releaseUnreleased('# Changelog\n', '1.0.0', '2026-12-22'),
		).toThrow('CHANGELOG.md has no [Unreleased] section');
	});
});
