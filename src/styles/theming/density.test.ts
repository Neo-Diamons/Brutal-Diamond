/// <reference types="vite/client" />
import { page } from 'vitest/browser';
import { afterEach, describe, expect, it } from 'vitest';
import { createRawSnippet } from 'svelte';
import { render } from 'vitest-browser-svelte';

import '@fontsource-variable/karla';
import '#lib/styles/index.css';
import '#lib/testing/themes';
import CardContent from '#lib/primitives/card/CardContent.svelte';
import Notice from '#lib/primitives/notice/Notice.svelte';
import Button from '#lib/primitives/button/Button.svelte';
import Input from '#lib/primitives/form/input/Input.svelte';
import Toast from '#lib/primitives/toast/Toast.svelte';
import NavListItem from '#lib/primitives/nav-list/NavListItem.svelte';
import { THEMES, getDensity, setDensity, setTheme } from './theme';

const sheets = import.meta.glob<string>(
	['/src/styles/density.css', '/src/styles/theming/themes/*/density.css'],
	{ query: '?raw', import: 'default', eager: true }
);
const DENSITY_TOKENS = Object.values(sheets).flatMap((css) =>
	[...css.matchAll(/^\s+(--[\w-]+):/gm)].map((match) => match[1])
);

const tokens = (el: Element) =>
	Object.fromEntries(
		DENSITY_TOKENS.map((name) => [name, getComputedStyle(el).getPropertyValue(name).trim()])
	);

const label = (text: string) => createRawSnippet(() => ({ render: () => `<span>${text}</span>` }));
const button = (name: string) => page.getByRole('button', { name }).element();
const height = (el: Element) => el.getBoundingClientRect().height;

afterEach(() => {
	delete document.documentElement.dataset.theme;
	delete document.documentElement.dataset.mode;
	delete document.documentElement.dataset.density;
});

describe('density', () => {
	it('is comfortable until set', () => {
		expect(getDensity()).toBe('comfortable');

		setDensity('compact');

		expect(getDensity()).toBe('compact');
	});

	describe.each(THEMES)('in the %s theme', (theme) => {
		it('shortens controls, which keep one height and a 24px target', async () => {
			await setTheme(theme);
			render(Button, { children: label('Go') });
			render(Button, { size: 'sm', children: label('Small') });
			render(Input, { label: 'Name' });
			const comfortable = height(button('Go'));

			setDensity('compact');

			expect(height(button('Go'))).toBeLessThan(comfortable);
			expect(height(page.getByLabelText('Name').element())).toBe(height(button('Go')));
			expect(height(button('Small'))).toBeGreaterThanOrEqual(24);
		});

		it('shortens containers', async () => {
			await setTheme(theme);
			render(CardContent, { 'data-testid': 'card', children: label('Body') });
			render(Notice, { 'data-testid': 'notice', children: label('Saved') });
			render(Toast, { 'data-testid': 'toast', duration: 0, children: label('Sent') });
			const toast = page.getByTestId('toast').element() as HTMLElement;
			const card = page.getByTestId('card').element();
			const notice = page.getByTestId('notice').element();
			const comfortable = [height(card), height(notice), toast.offsetHeight];

			setDensity('compact');

			expect(height(card)).toBeLessThan(comfortable[0]);
			expect(height(notice)).toBeLessThan(comfortable[1]);
			expect(toast.offsetHeight).toBeLessThan(comfortable[2]);
		});

		it('shortens navigation rows, which keep a 24px target', async () => {
			await setTheme(theme);
			render(NavListItem, { children: label('Profile') });
			const comfortable = height(button('Profile'));

			setDensity('compact');

			expect(height(button('Profile'))).toBeLessThan(comfortable);
			expect(height(button('Profile'))).toBeGreaterThanOrEqual(24);
		});

		it('tightens one region only, whatever mode is set inside it', async () => {
			await setTheme(theme);
			const region = document.body.appendChild(document.createElement('div'));
			const nested = region.appendChild(document.createElement('div'));
			render(Button, { children: label('Outside') });
			render(Button, { target: nested, props: { children: label('Inside') } });
			const comfortable = height(button('Outside'));

			setDensity('compact', region);
			nested.dataset.mode = 'dark';

			expect(height(button('Inside'))).toBeLessThan(comfortable);
			expect(height(button('Outside'))).toBe(comfortable);
			region.remove();
		});

		it('gives a comfortable region inside a compact one the spacing of the theme back', async () => {
			await setTheme(theme);
			const themed = tokens(document.documentElement);
			const region = document.body.appendChild(document.createElement('div'));
			const nested = region.appendChild(document.createElement('div'));
			render(Button, { children: label('Outside') });
			render(Button, { target: nested, props: { children: label('Inside') } });
			const comfortable = height(button('Outside'));

			setDensity('compact');
			setDensity('comfortable', region);
			nested.dataset.mode = 'dark';

			expect(tokens(region)).toEqual(themed);
			expect(tokens(nested)).toEqual(themed);
			expect(height(button('Inside'))).toBe(comfortable);
			expect(height(button('Outside'))).toBeLessThan(comfortable);
			region.remove();
		});
	});
});
