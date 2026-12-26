/** How a colour mode is registered. */
export type ModeDefinition = {
	/** Name shown to users, such as in a mode picker. */
	label: string;
	/** Fetches the mode's CSS. */
	load: () => Promise<unknown>;
};

/** Colour modes the library ships. */
export const modes = {
	light: { label: 'Light', load: async () => {} },
	dark: { label: 'Dark', load: () => import('./modes/dark.css') }
} satisfies Record<string, ModeDefinition>;

/** How a theme is registered. */
export type ThemeDefinition = {
	/** Name shown to users, such as in a theme picker. */
	label: string;
	/** Colour mode the theme defaults to. */
	mode: keyof typeof modes;
	/** Fetches the theme's CSS. */
	load: () => Promise<unknown>;
	/** Marks faint lines and surfaces as intended, which lowers the contrast floors of its tests. Defaults to `false`. */
	faintLines?: boolean;
};

/** Themes the library ships. */
export const themes = {
	base: {
		label: 'Base',
		mode: 'light',
		load: async () => {}
	},
	'neo-brutalism': {
		label: 'Neo-Brutalism',
		mode: 'light',
		load: () => import('./themes/neo-brutalism/index.css')
	},
	modern: {
		label: 'Modern',
		mode: 'dark',
		faintLines: true,
		load: () => import('./themes/modern/index.css')
	},
	outline: {
		label: 'Outline',
		mode: 'dark',
		load: () => import('./themes/outline/index.css')
	}
} satisfies Record<string, ThemeDefinition>;
