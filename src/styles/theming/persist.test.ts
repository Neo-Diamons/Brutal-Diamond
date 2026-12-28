/// <reference types="vite/client" />
import { afterEach, describe, expect, it } from 'vitest';

import '#lib/styles/index.css';
import guide from '../../../docs/getting-started.md?raw';
import { persistAppearance } from './persist';
import { getAppearance, setAppearance } from './theme';

const KEY = 'bd-appearance';
const root = document.documentElement;
const script = /<script>\n([^<]*bd-appearance[^<]*)<\/script>/.exec(guide)?.[1] ?? '';
const reload = () => {
	delete root.dataset.theme;
	delete root.dataset.mode;
	new Function(script)();
};
const saved = () => JSON.parse(localStorage.getItem(KEY) ?? '{}');

afterEach(async () => {
	await setAppearance({ theme: 'base', mode: null });
	localStorage.clear();
	delete root.dataset.theme;
	delete root.dataset.mode;
});

describe('persistAppearance', () => {
	it('applies the fallback of a first visit and saves later changes', async () => {
		await persistAppearance({ fallback: { theme: 'outline', mode: null } });
		expect(saved()).toEqual({ theme: 'outline', mode: null, shown: 'dark' });

		await setAppearance({ mode: 'light' });
		expect(saved()).toEqual({ theme: 'outline', mode: 'light', shown: 'light' });
	});

	it('restores the saved choice over the fallback', async () => {
		localStorage.setItem(KEY, JSON.stringify({ theme: 'modern', mode: 'light' }));

		await persistAppearance({ fallback: { theme: 'outline' } });

		expect(getAppearance()).toEqual({ theme: 'modern', mode: 'light' });
	});

	it('reports the saved choice before it is awaited, over what the script shows', async () => {
		localStorage.setItem(KEY, JSON.stringify({ theme: 'outline', mode: 'system', shown: 'dark' }));
		reload();

		const done = persistAppearance();

		expect(getAppearance()).toEqual({ theme: 'outline', mode: 'system' });
		await done;
	});

	it('ignores a saved value it cannot read', async () => {
		localStorage.setItem(KEY, 'nope');

		await persistAppearance({ fallback: { theme: 'outline' } });

		expect(getAppearance().theme).toBe('outline');
	});

	it('leaves the choice of a subtree out', async () => {
		await persistAppearance();
		await setAppearance({ theme: 'outline' }, document.createElement('div'));

		expect(saved().theme).toBe('base');
	});

	it('is shown before the app starts by the script of the guide', async () => {
		await persistAppearance();
		await setAppearance({ theme: 'outline', mode: 'light' });

		reload();

		expect(root.dataset.theme).toBe('outline');
		expect(root.dataset.mode).toBe('light');
	});

	it('leaves the page as written on a first visit', () => {
		reload();

		expect(script).not.toBe('');
		expect(root.dataset.theme).toBeUndefined();
	});
});
