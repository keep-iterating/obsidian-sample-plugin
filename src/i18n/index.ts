import en from './locales/en.json';

export type TranslationKey = keyof typeof en;

/** Add a language by creating `locales/<code>.json` and registering it here. */
const locales: Record<string, Partial<typeof en>> = { en };

let current: Partial<typeof en> = en;

/** Select the language for `t`. Unknown codes fall back to English. */
export function setLocale(code: string): void {
	current = locales[code] ?? en;
}

/** Translate a key, replacing `{name}` placeholders. Missing keys fall back to English. */
export function t(
	key: TranslationKey,
	vars?: Record<string, string | number>,
): string {
	const text = current[key] ?? en[key];
	if (!vars) return text;
	return text.replace(/\{(\w+)\}/g, (match, name: string) =>
		name in vars ? String(vars[name]) : match,
	);
}
