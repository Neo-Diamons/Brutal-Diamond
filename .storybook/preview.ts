/// <reference types="vite/client" />
import '@fontsource-variable/karla';
import '../src/styles/index.css';
import '@fontsource-variable/geist';
import '../src/styles/theming/themes/modern/index.css';
import '../src/styles/theming/themes/neo-brutalism/index.css';
import '../src/styles/theming/themes/outline/index.css';
import '../src/styles/theming/modes/dark.css';
import './preview.css';
import { mount } from 'svelte';
import Toaster from '../src/primitives/toast/Toaster.svelte';
import { toaster } from '../src/primitives/toast/toaster.svelte';
import {
	themeOptions,
	modeOptions,
	isMode,
	isTheme,
	isDensity,
	setDensity
} from '../src/styles/theming/theme';
import { themes } from '../src/styles/theming/registry';
import { svelte } from './svelte-language';
import { SyntaxHighlighter } from 'storybook/internal/components';
import { definePreview } from '@storybook/svelte-vite';
import addonA11y from '@storybook/addon-a11y';
import addonDocs from '@storybook/addon-docs';
import { docsPage } from './docs-page';

SyntaxHighlighter.registerLanguage('svelte', svelte);

const toasts = document.createElement('div');
toasts.className = 'bd-link-toaster';
let toastsMounted = false;
let toastId: number | undefined;

/**
 * Says in a toast that a link was clicked but not followed.
 *
 * @param href - Destination of the link.
 */
const showBlocked = (href: string): void => {
	if (!toastsMounted) {
		document.body.append(toasts);
		mount(Toaster, { target: toasts });
		toastsMounted = true;
	}
	if (toastId !== undefined) toaster.dismiss(toastId);
	toastId = toaster.push(`Link to ${href} clicked, navigation is off here`, { duration: 2000 });
};

document.addEventListener('click', (event) => {
	const link = (event.target as Element).closest('a[href^="#"]');
	if (!link || event.defaultPrevented) return;
	event.preventDefault();
	showBlocked(link.getAttribute('href') ?? '#');
});

const isBlank = (line = ''): boolean => line.trim() === '';
const isSpreadProp = (line = ''): boolean => /^ {2}\S/.test(line);
const indentOf = (line: string): string => /^\s*/.exec(line)?.[0] ?? '';

/**
 * Re-indents the props the Svelte addon splices in for `{...args}`. It writes them two spaces deep,
 * between two blank lines, whatever the depth of the component.
 *
 * @param code - Source of the story, as built by the addon.
 */
const alignSpreadProps = (code: string): string => {
	const lines = code.split('\n');
	const aligned: string[] = [];

	for (let at = 0; at < lines.length; at++) {
		let end = at + 1;
		while (isSpreadProp(lines[end])) end++;

		const isSpreadBlock = isBlank(lines[at]) && at > 0 && end > at + 1 && isBlank(lines[end]);
		if (!isSpreadBlock) {
			aligned.push(lines[at]);
			continue;
		}

		const indent = indentOf(aligned[aligned.length - 1]);
		aligned.push(...lines.slice(at + 1, end).map((line) => indent + line.trimStart()));
		at = end;
	}

	return aligned.join('\n');
};

const initialTheme: string = import.meta.env.VITE_STORYBOOK_THEME ?? 'neo-brutalism';
const initialMode: string = import.meta.env.VITE_STORYBOOK_MODE ?? 'auto';

/**
 * Applies the theme and the mode of the toolbar at once. `setTheme` applies them asynchronously,
 * which would show the story in the base theme first.
 *
 * @param theme - Value of the theme global.
 * @param mode - Value of the mode global, where anything but a mode follows the theme.
 */
const applyTheme = (theme: unknown, mode: unknown): void => {
	if (!isTheme(theme)) return;

	const root = document.documentElement;
	root.dataset.theme = theme;
	root.dataset.mode = isMode(mode) ? mode : themes[theme].mode;
};

applyTheme(initialTheme, initialMode);

export default definePreview({
	addons: [addonA11y(), addonDocs()],
	tags: ['autodocs'],
	parameters: {
		layout: 'centered',
		options: {
			showPanel: true
		},
		viewport: {
			options: {
				phone: { name: 'Phone', styles: { width: '390px', height: '844px' }, type: 'mobile' },
				tablet: { name: 'Tablet', styles: { width: '834px', height: '1112px' }, type: 'tablet' },
				desktop: {
					name: 'Desktop',
					styles: { width: '1280px', height: '800px' },
					type: 'desktop'
				}
			}
		},
		a11y: {
			test: 'error'
		},
		docs: {
			page: docsPage,
			stories: { filter: (story: { name: string }) => story.name !== 'Usage' },
			source: { language: 'svelte' as 'html', transform: alignSpreadProps }
		}
	},
	globalTypes: {
		theme: {
			description: 'Theme',
			toolbar: {
				title: 'Theme',
				icon: 'paintbrush',
				items: themeOptions.map(({ value, label }) => ({ value, title: label })),
				dynamicTitle: true
			}
		},
		mode: {
			description: 'Colour mode',
			toolbar: {
				title: 'Mode',
				icon: 'contrast',
				items: [
					{ value: 'auto', title: 'Theme default' },
					...modeOptions.map(({ value, label }) => ({ value, title: label }))
				],
				dynamicTitle: true
			}
		},
		density: {
			description: 'Density',
			toolbar: {
				title: 'Density',
				icon: 'component',
				items: [
					{ value: 'comfortable', title: 'Comfortable' },
					{ value: 'compact', title: 'Compact' }
				],
				dynamicTitle: true
			}
		},
		direction: {
			description: 'Text direction',
			toolbar: {
				title: 'Direction',
				icon: 'transfer',
				items: [
					{ value: 'ltr', title: 'Left to right' },
					{ value: 'rtl', title: 'Right to left' }
				],
				dynamicTitle: true
			}
		}
	},
	initialGlobals: {
		direction: 'ltr',
		density: 'comfortable',
		theme: initialTheme,
		mode: initialMode
	},
	decorators: [
		(story, { globals }) => {
			document.documentElement.dir = globals.direction === 'rtl' ? 'rtl' : 'ltr';
			applyTheme(globals.theme, globals.mode);
			if (isDensity(globals.density)) setDensity(globals.density);
			return story();
		}
	]
});
