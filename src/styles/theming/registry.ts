/** How a colour mode is registered. */
export type ModeDefinition = {
	/** Name shown to users, such as in a mode picker. */
	label: string;
};

/** Colour modes the library ships. */
export const modes = {
	light: { label: 'Light' },
	dark: { label: 'Dark' }
} satisfies Record<string, ModeDefinition>;

/** How a theme is registered. */
export type ThemeDefinition = {
	/** Name shown to users, such as in a theme picker. */
	label: string;
	/** Colour mode the theme defaults to. */
	mode: keyof typeof modes;
	/** Fetches the theme's CSS. Shipped themes have none, so that an app only bundles what it imports. */
	load?: () => Promise<unknown>;
	/** Marks faint lines and surfaces as intended, which lowers the contrast floors of its tests. Defaults to `false`. */
	faintLines?: boolean;
};

/** Themes the library ships. */
export const themes = {
	base: { label: 'Base', mode: 'light' },
	'neo-brutalism': { label: 'Neo-Brutalism', mode: 'light' },
	modern: { label: 'Modern', mode: 'dark', faintLines: true },
	outline: { label: 'Outline', mode: 'dark' }
} satisfies Record<string, ThemeDefinition>;
