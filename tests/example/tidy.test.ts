import { describe, expect, it } from 'vitest';
import { tidy } from '../../src/example/tidy';

describe('tidy', () => {
	it('strips trailing spaces and tabs and counts the lines', () => {
		expect(tidy('a  \nb\t\n', { collapseBlankLines: false })).toEqual({
			text: 'a\nb\n',
			changedLines: 2,
		});
	});

	it('keeps trailing spaces inside fenced blocks', () => {
		const md = 'a  \n```\ncode  \n```\n';
		expect(tidy(md, { collapseBlankLines: false })).toEqual({
			text: 'a\n```\ncode  \n```\n',
			changedLines: 1,
		});
	});

	it('collapses runs of blank lines and counts the removed lines', () => {
		expect(tidy('a\n\n\n\nb', { collapseBlankLines: true })).toEqual({
			text: 'a\n\nb',
			changedLines: 2,
		});
	});

	it('leaves blank-line runs alone when collapsing is off', () => {
		const md = 'a\n\n\n\nb';
		expect(tidy(md, { collapseBlankLines: false })).toEqual({
			text: md,
			changedLines: 0,
		});
	});

	it('does not collapse blank lines inside fenced blocks', () => {
		const md = '```\na\n\n\n\nb\n```\n';
		expect(tidy(md, { collapseBlankLines: true }).text).toBe(md);
	});

	it('leaves frontmatter unchanged byte for byte', () => {
		const md = '---\ntitle: x  \n\n\n\ntags: [a]\t\n---\nbody  \n';
		const result = tidy(md, { collapseBlankLines: true });
		expect(result.text).toBe(
			'---\ntitle: x  \n\n\n\ntags: [a]\t\n---\nbody\n',
		);
		expect(result.changedLines).toBe(1);
	});

	it('does not strip spaces before inline code in the middle of a line', () => {
		const md = 'a  `x`  b  \n';
		expect(tidy(md, { collapseBlankLines: false })).toEqual({
			text: 'a  `x`  b\n',
			changedLines: 1,
		});
	});

	it('strips trailing whitespace at the end of the document', () => {
		expect(tidy('a  ', { collapseBlankLines: false })).toEqual({
			text: 'a',
			changedLines: 1,
		});
	});

	it('preserves CRLF line endings', () => {
		expect(
			tidy('a  \r\n\r\n\r\n\r\nb', { collapseBlankLines: true }),
		).toEqual({
			text: 'a\r\n\r\nb',
			changedLines: 3,
		});
	});

	it('collapses blank lines that follow a fenced block', () => {
		const md = '```\nx\n```\n\n\n\nb';
		expect(tidy(md, { collapseBlankLines: true })).toEqual({
			text: '```\nx\n```\n\nb',
			changedLines: 2,
		});
	});

	it('reports no changes for tidy text', () => {
		expect(
			tidy('a\n\nb\n', { collapseBlankLines: true }).changedLines,
		).toBe(0);
	});
});
