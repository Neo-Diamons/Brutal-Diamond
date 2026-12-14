let current = $state<string | undefined>(undefined);

/**
 * Sets the locale that number fields use when they get no `locale` prop, such as `'fr-FR'`.
 *
 * @param locale - BCP 47 locale; `undefined` goes back to the browser's.
 */
export function setLocale(locale: string | undefined): void {
	current = locale;
}

/**
 * Reads the locale set with `setLocale`.
 *
 * @returns The default locale, or `undefined` when the browser's is used.
 */
export function getLocale(): string | undefined {
	return current;
}
