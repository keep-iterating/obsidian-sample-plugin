import { splitProtected } from '../core/protected-regions';

export interface TidyOptions {
	collapseBlankLines: boolean;
}

export interface TidyResult {
	text: string;
	changedLines: number;
}

/**
 * Strip trailing spaces and tabs and, optionally, collapse runs of blank lines
 * to a single blank line. Frontmatter, fenced code and inline code are never touched.
 */
export function tidy(markdown: string, opts: TidyOptions): TidyResult {
	const segments = splitProtected(markdown);
	let changedLines = 0;
	let atLineStart = true;
	let text = '';

	segments.forEach((segment, index) => {
		let out = segment.text;
		if (!segment.protected) {
			const isLast = index === segments.length - 1;
			// Only whitespace right before a line ending (or the end of the
			// document) is trailing; spaces before inline code are not.
			out = out.replace(
				isLast ? /[ \t]+(?=\r?\n|$)/g : /[ \t]+(?=\r?\n)/g,
				() => {
					changedLines++;
					return '';
				},
			);
			if (opts.collapseBlankLines) {
				// A run of newlines that starts a line has no line to finish first,
				// so it holds one more blank line than the same run mid-line.
				out = out.replace(/(?:\r?\n){2,}/g, (run, offset: number) => {
					const newlines = run.match(/\r?\n/g) ?? [];
					const keep = offset === 0 && atLineStart ? 1 : 2;
					if (newlines.length <= keep) return run;
					changedLines += newlines.length - keep;
					return newlines.slice(0, keep).join('');
				});
			}
		}
		text += out;
		atLineStart = out === '' ? atLineStart : out.endsWith('\n');
	});

	return { text, changedLines };
}
