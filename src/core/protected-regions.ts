export type Segment = { text: string; protected: boolean };

/** Split into lines, keeping each line's terminator (\n or \r\n) attached. */
function splitLines(text: string): string[] {
	const lines: string[] = [];
	let start = 0;
	while (start < text.length) {
		const nl = text.indexOf('\n', start);
		const end = nl === -1 ? text.length : nl + 1;
		lines.push(text.slice(start, end));
		start = end;
	}
	return lines;
}

function stripEol(line: string): string {
	return line.replace(/\r?\n$/, '');
}

/** Returns the fence char and length if the line opens a fence. */
function fenceOpener(line: string): { char: string; length: number } | null {
	const content = stripEol(line);
	let i = 0;
	while (i < content.length && i < 4 && content[i] === ' ') i++;
	if (i > 3) return null;
	const char = content[i];
	if (char !== '`' && char !== '~') return null;
	let n = 0;
	while (content[i + n] === char) n++;
	if (n < 3) return null;
	// CommonMark: a backtick fence's info string may not contain a backtick.
	if (char === '`' && content.slice(i + n).includes('`')) return null;
	return { char, length: n };
}

function closesFence(
	line: string,
	fence: { char: string; length: number },
): boolean {
	const content = stripEol(line);
	let i = 0;
	while (i < content.length && i < 4 && content[i] === ' ') i++;
	if (i > 3) return false;
	let n = 0;
	while (content[i + n] === fence.char) n++;
	return n >= fence.length && content.slice(i + n).trim() === '';
}

/** Index just past the closing frontmatter line, or -1 if there is none. */
function frontmatterEnd(lines: string[]): number {
	if (lines.length === 0 || stripEol(lines[0] ?? '') !== '---') return -1;
	for (let i = 1; i < lines.length; i++) {
		if (stripEol(lines[i] ?? '') === '---') return i + 1;
	}
	return -1;
}

/** Split plain text into inline-code (protected) and other (unprotected) segments. */
function splitInlineCode(text: string): Segment[] {
	const out: Segment[] = [];
	let plainStart = 0;
	let i = 0;
	while (i < text.length) {
		if (text[i] !== '`') {
			i++;
			continue;
		}
		let n = 0;
		while (text[i + n] === '`') n++;
		// Find the next run of exactly n backticks.
		let j = i + n;
		let closeEnd = -1;
		while (j < text.length) {
			if (text[j] !== '`') {
				j++;
				continue;
			}
			let m = 0;
			while (text[j + m] === '`') m++;
			if (m === n) {
				closeEnd = j + m;
				break;
			}
			j += m;
		}
		if (closeEnd === -1) {
			i += n; // unmatched run is plain text
			continue;
		}
		if (i > plainStart)
			out.push({ text: text.slice(plainStart, i), protected: false });
		out.push({ text: text.slice(i, closeEnd), protected: true });
		plainStart = closeEnd;
		i = closeEnd;
	}
	if (plainStart < text.length)
		out.push({ text: text.slice(plainStart), protected: false });
	return out;
}

function pushMerged(segments: Segment[], seg: Segment): void {
	if (seg.text === '') return;
	const last = segments[segments.length - 1];
	if (last && last.protected === seg.protected) last.text += seg.text;
	else segments.push({ ...seg });
}

/**
 * Split markdown into protected (frontmatter, fenced code, inline code) and
 * unprotected segments. Joining all segment text reproduces the input exactly.
 */
export function splitProtected(markdown: string): Segment[] {
	const lines = splitLines(markdown);
	const segments: Segment[] = [];
	let plain = '';

	const flushPlain = () => {
		for (const seg of splitInlineCode(plain)) pushMerged(segments, seg);
		plain = '';
	};

	let i = 0;
	const fmEnd = frontmatterEnd(lines);
	if (fmEnd > 0) {
		pushMerged(segments, {
			text: lines.slice(0, fmEnd).join(''),
			protected: true,
		});
		i = fmEnd;
	}

	while (i < lines.length) {
		const line = lines[i] ?? '';
		const fence = fenceOpener(line);
		if (!fence) {
			plain += line;
			i++;
			continue;
		}
		flushPlain();
		let block = line;
		i++;
		while (i < lines.length) {
			const next = lines[i] ?? '';
			block += next;
			i++;
			if (closesFence(next, fence)) break;
		}
		pushMerged(segments, { text: block, protected: true });
	}
	flushPlain();
	return segments;
}

/** Apply fn to unprotected text only; protected text is returned byte-identical. */
export function mapUnprotected(
	markdown: string,
	fn: (text: string) => string,
): string {
	return splitProtected(markdown)
		.map((s) => (s.protected ? s.text : fn(s.text)))
		.join('');
}
