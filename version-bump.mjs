import { readFileSync, writeFileSync } from 'fs';
import { releaseUnreleased } from './scripts/changelog.mjs';

const targetVersion = process.env.npm_package_version;

const writeJson = (path, data) =>
	writeFileSync(path, JSON.stringify(data, null, '\t') + '\n');

// read minAppVersion from manifest.json and bump version to target version
const manifest = JSON.parse(readFileSync('manifest.json', 'utf8'));
const { minAppVersion } = manifest;
manifest.version = targetVersion;
writeJson('manifest.json', manifest);

// update versions.json with target version and minAppVersion from manifest.json
// but only if the target version is not already in versions.json
const versions = JSON.parse(readFileSync('versions.json', 'utf8'));
if (!(targetVersion in versions)) {
	versions[targetVersion] = minAppVersion;
	writeJson('versions.json', versions);
}

// move the Unreleased changelog entries under the new version, dated today (local time)
const now = new Date();
const pad = (n) => String(n).padStart(2, '0');
const today = `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
const changelog = readFileSync('CHANGELOG.md', 'utf8');
writeFileSync(
	'CHANGELOG.md',
	releaseUnreleased(changelog, targetVersion, today),
);
