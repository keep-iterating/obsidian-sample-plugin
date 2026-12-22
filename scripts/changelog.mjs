const HEADING = '## [Unreleased]';

/**
 * Turn the `## [Unreleased]` section into a released one and add a fresh,
 * empty `## [Unreleased]` above it.
 * @param {string} changelog contents of CHANGELOG.md
 * @param {string} version the version being released
 * @param {string} date release date as YYYY-MM-DD
 * @returns {string}
 */
export function releaseUnreleased(changelog, version, date) {
	if (!changelog.includes(HEADING)) {
		throw new Error('CHANGELOG.md has no [Unreleased] section');
	}
	return changelog.replace(
		HEADING,
		() => `${HEADING}\n\n## [${version}] - ${date}`,
	);
}
