import { appearanceListeners } from './internal/listeners';
import { getAppearance, getMode, isMode, isTheme, setAppearance, type Appearance } from './theme';

/** Options of {@link persistAppearance}. */
export type PersistOptions = {
	/** `localStorage` key of the choice, which the inline script reads too. Defaults to `'bd-appearance'`. */
	key?: string;
	/** Choice of a first visit, when nothing is saved yet. */
	fallback?: Partial<Appearance>;
};

let storageKey = 'bd-appearance';

function read(key: string): Partial<Appearance> {
	try {
		const { theme, mode } = JSON.parse(localStorage.getItem(key) ?? '{}');
		return {
			...(isTheme(theme) && { theme }),
			...((isMode(mode) || mode === 'system' || mode === null) && { mode })
		};
	} catch {
		return {};
	}
}

function save(root: HTMLElement): void {
	if (root !== document.documentElement) return;

	const value = JSON.stringify({ ...getAppearance(root), shown: getMode(root) });
	try {
		localStorage.setItem(storageKey, value);
	} catch {
		return;
	}
}

/**
 * Restores the saved theme and mode of the page, then saves every later change to `localStorage`.
 * Call it once in the browser, after {@link registerTheme} and before the components that read the
 * choice mount. To show the choice from the first paint,
 * pair it with the inline script of the getting started guide.
 *
 * @param options - Storage key and first-visit choice.
 * @returns Resolves once the restored choice is applied.
 */
export function persistAppearance({ key = 'bd-appearance', fallback }: PersistOptions = {}) {
	storageKey = key;
	appearanceListeners.add(save);

	return setAppearance({ ...fallback, ...read(key) });
}
