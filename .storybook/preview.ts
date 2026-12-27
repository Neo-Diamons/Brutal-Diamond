/// <reference types="vite/client" />
import '@fontsource-variable/karla';
import '../src/styles/index.css';
import '@fontsource-variable/geist';
import '../src/styles/theming/themes/modern/index.css';
import '../src/styles/theming/themes/neo-brutalism/index.css';
import '../src/styles/theming/themes/outline/index.css';
import '../src/styles/theming/modes/dark.css';
import './preview.css';
import {
	setMode,
	setTheme,
	themeOptions,
	modeOptions,
	isMode,
	isTheme,
	isDensity,
	setDensity
} from '../src/styles/theming/theme';
import { svelte } from './svelte-language';
import { SyntaxHighlighter } from 'storybook/internal/components';
import { definePreview } from '@storybook/svelte-vite';
import addonA11y from '@storybook/addon-a11y';
import addonDocs from '@storybook/addon-docs';
import { docsPage } from './docs-page';

SyntaxHighlighter.registerLanguage('svelte', svelte);

document.addEventListener('click', (event) => {
	const link = (event.target as Element).closest('a[href^="#"]');
	if (link) event.preventDefault();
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
		theme: import.meta.env.VITE_STORYBOOK_THEME ?? 'neo-brutalism',
		mode: import.meta.env.VITE_STORYBOOK_MODE ?? 'auto'
	},
	decorators: [
		(story, { globals }) => {
			document.documentElement.dir = globals.direction === 'rtl' ? 'rtl' : 'ltr';
			if (isTheme(globals.theme)) setTheme(globals.theme).catch(console.error);
			if (isDensity(globals.density)) setDensity(globals.density);
			setMode(isMode(globals.mode) ? globals.mode : null).catch(console.error);
			return story();
		}
	]
});
