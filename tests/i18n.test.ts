import { afterEach, describe, expect, it } from 'vitest';
import { setLocale, t } from '../src/i18n';

describe('i18n', () => {
	afterEach(() => setLocale('en'));

	it('replaces placeholders', () => {
		expect(t('noticeTidied', { count: 3 })).toBe('Tidied 3 lines');
	});

	it('leaves placeholders without a value as-is', () => {
		expect(t('noticeOptedOut', {})).toBe(
			'This note has opted out of {name}',
		);
	});

	it('falls back to English for an unknown locale', () => {
		setLocale('xx');
		expect(t('modalCancel')).toBe('Cancel');
	});
});
