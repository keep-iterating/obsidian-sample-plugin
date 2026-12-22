import { describe, expect, it } from 'vitest';
import { isOptedOut } from '../../src/core/note-opt-out';

describe('isOptedOut', () => {
	const id = 'template-demo';

	it('opts out for boolean false', () => {
		expect(isOptedOut({ [id]: false }, id)).toBe(true);
	});

	it('opts out for the string "false"', () => {
		expect(isOptedOut({ [id]: 'false' }, id)).toBe(true);
	});

	it('does not opt out for true', () => {
		expect(isOptedOut({ [id]: true }, id)).toBe(false);
	});

	it('does not opt out without frontmatter or key', () => {
		expect(isOptedOut(undefined, id)).toBe(false);
		expect(isOptedOut({}, id)).toBe(false);
	});
});
