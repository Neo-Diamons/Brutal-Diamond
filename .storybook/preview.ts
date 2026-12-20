/// <reference types="vite/client" />
import '../src/styles/theming/font';
import '../src/styles/index.css';
import '../src/styles/theming/themes/neo-brutalism.css';
import '../src/styles/theming/themes/outline.css';
import '../src/styles/theming/modes/dark.css';
import './preview.css';
import {
	setMode,
	setTheme,
	themeOptions,
	modeOptions,
	isMode,
	isTheme
} from '../src/styles/theming/theme';
import type { Preview } from '@storybook/svelte-vite';

document.addEventListener('click', (event) => {
	const link = (event.target as Element).closest('a[href^="#"]');
	if (link) event.preventDefault();
});

const preview: Preview = {
	tags: ['autodocs'],
	parameters: {
		layout: 'centered',
		options: {
			storySort: { method: 'alphabetical', order: ['Overview'] },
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
		theme: import.meta.env.VITE_STORYBOOK_THEME ?? 'neo-brutalism',
		mode: import.meta.env.VITE_STORYBOOK_MODE ?? 'auto'
	},
	decorators: [
		(story, { globals }) => {
			document.documentElement.dir = globals.direction === 'rtl' ? 'rtl' : 'ltr';
			if (isTheme(globals.theme)) setTheme(globals.theme).catch(console.error);
			setMode(isMode(globals.mode) ? globals.mode : null).catch(console.error);
			return story();
		}
	]
};

export default preview;
