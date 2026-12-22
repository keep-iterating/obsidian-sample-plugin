/**
 * True when a note's frontmatter turns the plugin off for that note, e.g.
 * `template-demo: false`. `true` or a missing key does not force-enable anything.
 */
export function isOptedOut(
	frontmatter: Record<string, unknown> | undefined,
	pluginId: string,
): boolean {
	const value = frontmatter?.[pluginId];
	return value === false || value === 'false';
}
