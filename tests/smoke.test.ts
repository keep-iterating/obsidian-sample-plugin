import { describe, expect, it } from 'vitest';
import manifest from '../manifest.json';

describe('manifest', () => {
	it('does not use "obsidian" in the plugin id', () => {
		expect(manifest.id).not.toMatch(/obsidian/i);
	});
});
