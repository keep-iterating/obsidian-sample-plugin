import { describe, expect, it } from 'vitest';
import {
	mapUnprotected,
	splitProtected,
} from '../../src/core/protected-regions';

function check(input: string) {
	const segments = splitProtected(input);
	expect(segments.map((s) => s.text).join('')).toBe(input);
	return segments;
}

function protectedText(input: string): string[] {
	return check(input)
		.filter((s) => s.protected)
		.map((s) => s.text);
}

describe('splitProtected', () => {
	it('protects frontmatter at the start', () => {
		const input = '---\ntitle: x\n---\nbody\n';
		expect(protectedText(input)).toEqual(['---\ntitle: x\n---\n']);
	});

	it('protects CRLF frontmatter', () => {
		const input = '---\r\ntitle: x\r\n---\r\nbody\r\n';
		expect(protectedText(input)).toEqual(['---\r\ntitle: x\r\n---\r\n']);
	});

	it('does not protect --- in the middle of a document', () => {
		const input = 'intro\n---\nnot: frontmatter\n---\nbody\n';
		expect(protectedText(input)).toEqual([]);
	});

	it('does not protect unclosed frontmatter', () => {
		const input = '---\ntitle: x\nbody\n';
		expect(protectedText(input)).toEqual([]);
	});

	it('protects a fence with an info string', () => {
		const input = 'a\n```ts\nconst x = 1;  \n```\nb\n';
		expect(protectedText(input)).toEqual(['```ts\nconst x = 1;  \n```\n']);
	});

	it('protects a tilde fence', () => {
		const input = 'a\n~~~\nx  \n~~~\nb\n';
		expect(protectedText(input)).toEqual(['~~~\nx  \n~~~\n']);
	});

	it('keeps a shorter fence inside a longer fence protected', () => {
		const input = 'a\n````\n```\ninner\n```\n````\nb\n';
		expect(protectedText(input)).toEqual(['````\n```\ninner\n```\n````\n']);
	});

	it('does not close a fence with a different character', () => {
		const input = '```\nx\n~~~\ny\n```\nb\n';
		expect(protectedText(input)).toEqual(['```\nx\n~~~\ny\n```\n']);
	});

	it('protects an unclosed fence to the end of the input', () => {
		const input = 'a\n```\nx  \ny';
		expect(protectedText(input)).toEqual(['```\nx  \ny']);
	});

	it('protects inline code', () => {
		expect(protectedText('a `b  c` d')).toEqual(['`b  c`']);
	});

	it('treats a double-backtick span containing a backtick as one segment', () => {
		expect(protectedText('x `` a ` b `` y')).toEqual(['`` a ` b ``']);
	});

	it('treats an unmatched backtick run as plain text', () => {
		expect(protectedText('a ` b')).toEqual([]);
	});

	it('does not scan for inline code inside frontmatter or fences', () => {
		const input = '---\na: `x\n---\n```\n`y\n```\nz\n';
		// Adjacent protected regions merge into one segment.
		expect(protectedText(input)).toEqual([
			'---\na: `x\n---\n```\n`y\n```\n',
		]);
	});
});

describe('mapUnprotected', () => {
	it('leaves CRLF input and fenced content untouched', () => {
		const out = mapUnprotected('a  \r\n```\nx  \n```\r\n', (s) =>
			s.replace(/ +(\r?\n)/g, '$1'),
		);
		expect(out).toBe('a\r\n```\nx  \n```\r\n');
	});

	it('is identity for an identity function', () => {
		const input = '---\na: 1\n---\n`x` text\n~~~\ncode\n';
		expect(mapUnprotected(input, (s) => s)).toBe(input);
	});
});
