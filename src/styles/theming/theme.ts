import { appearanceListeners } from './internal/listeners';
import { modes, themes, type ThemeDefinition } from './registry';

/** Name of a colour mode the library ships. */
export type Mode = keyof typeof modes;

/**
 * Names of the themes an app adds with {@link registerTheme}. Augment it to type them:
 * `declare module 'brutal-diamond' { interface CustomThemes { mine: true } }`.
 */
// eslint-disable-next-line @typescript-eslint/no-empty-object-type -- Apps augment it.
export interface CustomThemes {}

/** Name of a theme (a design: borders, shadows, type), shipped or registered. */
export type Theme = keyof typeof themes | keyof CustomThemes;

/** A theme an app adds with {@link registerTheme}. */
export type CustomTheme = {
	/** Name shown to users, such as in a theme picker. */
	label: string;
	/** Colour mode the theme defaults to. */
	mode: Mode;
	/** Fetches the theme's CSS on demand. Leave it out when the CSS is already imported. */
	load?: () => Promise<unknown>;
};

/** What a user chose for the mode: a mode, the operating system's one, or `null` for the theme's own. */
export type ModeChoice = Mode | 'system' | null;

/** The theme and the mode chosen for an element. */
export type Appearance = {
	/** Design of the components. */
	theme: Theme;
	/** Colour mode choice. */
	mode: ModeChoice;
};

/** Spacing of the components: the theme's own, or tighter. */
export type Density = 'comfortable' | 'compact';

const definitions: Record<string, ThemeDefinition> = themes;

/** Names of the shipped and registered themes. All but `DEFAULT_THEME` need their CSS imported. */
export const THEMES = Object.keys(themes) as Theme[];

/** Names of the colour modes the library ships. All but `DEFAULT_MODE` need their CSS imported. */
export const MODES = Object.keys(modes) as Mode[];

/** The theme used when none is set. */
export const DEFAULT_THEME: Theme = 'base';

/** The mode used when neither a mode nor a theme is set. */
export const DEFAULT_MODE: Mode = 'light';

/** The densities the library ships. */
export const DENSITIES: Density[] = ['comfortable', 'compact'];

/** The density used when none is set. */
export const DEFAULT_DENSITY: Density = 'comfortable';

/** Every shipped and registered theme with a display label, ready for a picker. */
export const themeOptions: { value: Theme; label: string }[] = THEMES.map((value) => ({
	value,
	label: definitions[value]!.label
}));

/** Every shipped mode with a display label, ready for a picker. */
export const modeOptions: { value: Mode; label: string }[] = MODES.map((value) => ({
	value,
	label: modes[value].label
}));

/**
 * Checks that a value is the name of a shipped or registered theme.
 *
 * @param value - Value to test.
 * @returns Whether `value` is a {@link Theme}.
 */
export const isTheme = (value: unknown): value is Theme =>
	typeof value === 'string' && Object.hasOwn(definitions, value);

/**
 * Adds a theme of the app, so that the helpers, `THEMES` and `themeOptions` know it. Call it before
 * rendering a picker. Registering a name again replaces the theme, which is how a shipped theme gets a
 * loader to fetch its CSS on demand.
 *
 * @param name - Value of `data-theme` in the theme's CSS.
 * @param theme - Label, default mode and optional CSS loader of the theme.
 */
export function registerTheme(name: Theme, { label, mode, load }: CustomTheme): void {
	definitions[name] = { label, mode, ...(load && { load }) };

	const option = { value: name, label };
	const at = THEMES.indexOf(name);
	if (at === -1) {
		THEMES.push(name);
		themeOptions.push(option);
	} else {
		themeOptions[at] = option;
	}
}

/**
 * Gives the colour mode a theme defaults to. Safe to call on the server.
 *
 * @param theme - Theme to look up.
 * @returns The mode used when none is chosen.
 */
export const getThemeMode = (theme: Theme): Mode => definitions[theme]?.mode ?? DEFAULT_MODE;

/**
 * Checks that a value is the name of a shipped mode.
 *
 * @param value - Value to test.
 * @returns Whether `value` is a {@link Mode}.
 */
export const isMode = (value: unknown): value is Mode =>
	typeof value === 'string' && Object.hasOwn(modes, value);

/**
 * Checks that a value is the name of a shipped density.
 *
 * @param value - Value to test.
 * @returns Whether `value` is a {@link Density}.
 */
export const isDensity = (value: unknown): value is Density => DENSITIES.includes(value as Density);

/**
 * Reads the density set on `root`.
 *
 * @param root - Element to read the density from.
 * @returns The density set on `root` itself, the default one when none is set.
 */
export function getDensity(root: HTMLElement = document.documentElement): Density {
	const value = root.dataset.density;
	return isDensity(value) ? value : DEFAULT_DENSITY;
}

/**
 * Switches the density (the spacing) of `root` by writing `data-density` on it, independently of the
 * theme and the mode. `'comfortable'` also opts a region out of a `'compact'` ancestor.
 *
 * @param density - Density to apply.
 * @param root - Element that receives the density (the whole page by default).
 */
export function setDensity(density: Density, root: HTMLElement = document.documentElement): void {
	root.dataset.density = density;
}

/**
 * Reads the theme currently applied to `root`.
 *
 * @param root - Element to read the theme from.
 * @returns The applied theme, the default one when none is set.
 */
export function getTheme(root: HTMLElement = document.documentElement): Theme {
	const value = root.dataset.theme;
	return isTheme(value) ? value : DEFAULT_THEME;
}

/**
 * Reads the colour mode currently applied to `root`.
 *
 * @param root - Element to read the mode from.
 * @returns The applied mode, the theme's own mode when none is set.
 */
export function getMode(root: HTMLElement = document.documentElement): Mode {
	const value = root.dataset.mode;
	return isMode(value) ? value : getThemeMode(getTheme(root));
}

type Choice = { theme: string; mode: ModeChoice };

/** Latest choice per root, so a slow load can't overwrite a newer one. */
const latest = new WeakMap<HTMLElement, Choice>();

/** Last choice actually applied to the DOM per root, the fallback when a load fails. */
const applied = new WeakMap<HTMLElement, Choice>();

/** Stops listening to the operating system, for each root that follows it. */
const followed = new WeakMap<HTMLElement, () => void>();

const systemQuery = (): MediaQueryList => window.matchMedia('(prefers-color-scheme: dark)');

const readChoice = (root: HTMLElement): Choice =>
	latest.get(root) ?? {
		theme: root.dataset.theme ?? DEFAULT_THEME,
		mode: isMode(root.dataset.mode) ? root.dataset.mode : null
	};

/** Starts or stops listening to the operating system, as the choice of `root` asks. */
function watchSystem(root: HTMLElement, mode: ModeChoice): void {
	if (mode !== 'system') {
		followed.get(root)?.();
		followed.delete(root);
		return;
	}
	if (followed.has(root)) return;

	const query = systemQuery();
	const update = () => commit(root, {}).catch(() => {});
	query.addEventListener('change', update);
	followed.set(root, () => query.removeEventListener('change', update));
}

async function commit(root: HTMLElement, patch: Partial<Choice>): Promise<void> {
	const previous = readChoice(root);
	const set = Object.entries(patch).filter(([, value]) => value !== undefined);
	const choice: Choice = { ...previous, ...Object.fromEntries(set) };
	latest.set(root, choice);
	watchSystem(root, choice.mode);

	const system = choice.mode === 'system' ? (systemQuery().matches ? 'dark' : 'light') : null;
	const shipped = definitions[choice.theme];
	const mode = system ?? (choice.mode as Mode | null) ?? shipped?.mode ?? DEFAULT_MODE;
	try {
		await shipped?.load?.();
	} catch (error) {
		if (latest.get(root) === choice) {
			const fallback = applied.get(root) ?? previous;
			const restored: Choice = patch.mode === 'system' ? { ...fallback, mode: 'system' } : fallback;
			latest.set(root, restored);
			watchSystem(root, restored.mode);
		}
		throw error;
	}

	if (latest.get(root) === choice) {
		root.dataset.theme = choice.theme;
		root.dataset.mode = mode;
		applied.set(root, choice);
		appearanceListeners.forEach((listener) => listener(root));
	}
}

/**
 * Reads what was chosen for `root`, to show it in a picker. It includes a choice still loading.
 *
 * @param root - Element to read the choice from.
 * @returns The theme, the default one when unknown, and the mode choice.
 */
export function getAppearance(root: HTMLElement = document.documentElement): Appearance {
	const { theme, mode } = readChoice(root);
	return { theme: isTheme(theme) ? theme : DEFAULT_THEME, mode };
}

/**
 * Sets the theme, the mode or both in one change, once the theme's loader, if any, resolves. What is left out or
 * `undefined` stays as it is. When calls overlap, the last call wins.
 *
 * @param appearance - Theme and mode to apply. A `'system'` mode follows the operating system, and
 *   `null` follows the theme.
 * @param root - Element that receives them (the whole page by default).
 * @returns Resolves once applied (or superseded by a newer call).
 */
export const setAppearance = (
	appearance: Partial<Appearance>,
	root: HTMLElement = document.documentElement
) => commit(root, appearance);

/**
 * Switches the theme (the design) of `root`. Import its CSS, or give it a loader with
 * {@link registerTheme}. Unless a mode was chosen with {@link setMode}, the mode follows the theme's own one.
 * When calls overlap, the last call wins, whatever order their loaders finish in.
 *
 * @param theme - Theme to apply.
 * @param root - Element that receives the theme (the whole page by default).
 * @returns Resolves once applied (or superseded by a newer call).
 */
export const setTheme = (theme: Theme, root: HTMLElement = document.documentElement) =>
	commit(root, { theme });

/**
 * Switches the colour mode of `root`, independently of the theme. Set the theme and the mode on the
 * same element. A custom `data-theme` on `root` is kept.
 *
 * @param mode - Mode to apply, `'system'` to follow the operating system, or `null` to follow the
 *   theme's own mode again.
 * @param root - Element that receives the mode (the whole page by default).
 * @returns Resolves once applied (or superseded by a newer call).
 */
export const setMode = (mode: ModeChoice, root: HTMLElement = document.documentElement) =>
	commit(root, { mode });

/**
 * Follows the operating system's light or dark preference, live, until another mode is set.
 *
 * @param root - Element that receives the mode (the whole page by default).
 * @returns Stops following and keeps the current system mode.
 */
export function followSystemMode(root: HTMLElement = document.documentElement): () => void {
	setMode('system', root).catch(() => {});
	const own = followed.get(root);

	return () => {
		if (!own || followed.get(root) !== own) return;

		const mode = systemQuery().matches ? 'dark' : 'light';
		const choice = latest.get(root);
		if (choice) choice.mode = mode;
		watchSystem(root, mode);
		appearanceListeners.forEach((listener) => listener(root));
	};
}
