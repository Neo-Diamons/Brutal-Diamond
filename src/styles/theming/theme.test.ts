/// <reference types="vite/client" />
import { afterEach, describe, expect, it, vi } from 'vitest';

import '#lib/styles/index.css';
import './themes/neo-brutalism/index.css';
import './themes/outline/index.css';
import './modes/dark.css';
import './font';
import { modes, themes } from './registry';
import { MODES, followSystemMode, getMode, getTheme, setMode, setTheme } from './theme';

afterEach(() => {
	vi.restoreAllMocks();
	delete document.documentElement.dataset.theme;
	delete document.documentElement.dataset.mode;
});

describe('theme', () => {
	it('defaults to base', () => {
		expect(getTheme()).toBe('base');
	});

	it('switches the page and loads the outline styles on demand', async () => {
		await setTheme('outline');

		expect(getTheme()).toBe('outline');
		expect(document.documentElement.dataset.theme).toBe('outline');
		expect(getComputedStyle(document.documentElement).getPropertyValue('--color-ink').trim()).toBe(
			'#f2f1ee'
		);
	});

	it('can theme a subtree only', async () => {
		const box = document.createElement('div');
		document.body.append(box);
		await setTheme('outline', box);

		expect(getTheme(box)).toBe('outline');
		expect(getTheme()).toBe('base');
		box.remove();
	});

	it('keeps the last requested theme when calls overlap', async () => {
		const slow = setTheme('outline');
		const fast = setTheme('base');
		await Promise.all([slow, fast]);

		expect(getTheme()).toBe('base');
	});

	it('ignores an unknown theme name on the element', () => {
		document.documentElement.dataset.theme = 'nope';
		expect(getTheme()).toBe('base');
	});

	it('keeps the base colours for an unknown theme name', () => {
		const accent = () =>
			getComputedStyle(document.documentElement).getPropertyValue('--bg-primary');
		const base = accent();
		document.documentElement.dataset.theme = 'nope';
		expect(base).not.toBe('');
		expect(accent()).toBe(base);
	});

	it('returns to base', async () => {
		await setTheme('outline');
		await setTheme('base');
		expect(getTheme()).toBe('base');
	});

	it('follows the theme mode until one is chosen', async () => {
		await setTheme('outline');
		expect(getMode()).toBe('dark');

		await setMode('light');
		expect(getTheme()).toBe('outline');
		expect(getMode()).toBe('light');

		await setTheme('base');
		expect(getMode()).toBe('light');
		await setTheme('outline');
		expect(getMode()).toBe('light');

		await setMode(null);
		expect(getMode()).toBe('dark');
	});

	it.each(MODES)('sets color-scheme to the %s mode', async (mode) => {
		await setMode(mode);

		expect(getComputedStyle(document.documentElement).colorScheme).toBe(mode);
	});

	it('follows the system colour scheme until stopped', async () => {
		const listeners = new Set<() => void>();
		const query = {
			matches: true,
			addEventListener: (_: string, fn: () => void) => listeners.add(fn),
			removeEventListener: (_: string, fn: () => void) => listeners.delete(fn)
		};
		vi.spyOn(window, 'matchMedia').mockReturnValue(query as unknown as MediaQueryList);

		const stop = followSystemMode();
		await vi.waitUntil(() => getMode() === 'dark');

		query.matches = false;
		listeners.forEach((fn) => fn());
		await vi.waitUntil(() => getMode() === 'light');

		stop();
		expect(listeners.size).toBe(0);
	});

	it('stays on the current mode when the system one fails to load', async () => {
		const load = vi.spyOn(modes.dark, 'load').mockRejectedValue(new Error('offline'));
		const query = { matches: true, addEventListener: () => {}, removeEventListener: () => {} };
		vi.spyOn(window, 'matchMedia').mockReturnValue(query as unknown as MediaQueryList);
		const root = document.createElement('div');

		followSystemMode(root)();
		await vi.waitUntil(() => load.mock.settledResults[0]?.type === 'rejected');

		expect(root.dataset.mode).toBeUndefined();
	});

	it('keeps a mode already set on the element when switching theme', async () => {
		const root = document.createElement('div');
		root.dataset.mode = 'dark';

		await setTheme('base', root);

		expect(getMode(root)).toBe('dark');
	});

	it('keeps the last requested mode when calls overlap', async () => {
		const slow = setMode('dark');
		const fast = setMode('light');
		await Promise.all([slow, fast]);

		expect(getMode()).toBe('light');
	});

	it('themes and modes a subtree only', async () => {
		const box = document.createElement('div');
		document.body.append(box);
		await setMode('dark', box);

		expect(getMode(box)).toBe('dark');
		expect(getMode()).toBe('light');
		box.remove();
	});

	it('rejects and keeps the applied theme when its CSS fails to load', async () => {
		vi.spyOn(themes.outline, 'load').mockRejectedValue(new Error('offline'));

		const root = document.createElement('div');

		await expect(setTheme('outline', root)).rejects.toThrow('offline');

		expect(getTheme(root)).toBe('base');
		expect(root.dataset.theme).toBeUndefined();
	});

	it('falls back to the last applied choice after a failed load', async () => {
		const root = document.createElement('div');
		await setTheme('base', root);
		vi.spyOn(themes.outline, 'load').mockRejectedValueOnce(new Error('offline'));

		await expect(setTheme('outline', root)).rejects.toThrow('offline');
		await setMode('dark', root);

		expect(getTheme(root)).toBe('base');
		expect(getMode(root)).toBe('dark');
	});

	it('does not clobber a newer choice when an older load fails', async () => {
		vi.spyOn(themes.outline, 'load').mockRejectedValueOnce(new Error('offline'));

		const failing = setTheme('outline');
		const newer = setTheme('base');

		await expect(failing).rejects.toThrow('offline');
		await newer;
		expect(getTheme()).toBe('base');
	});
});

const files = (glob: Record<string, string>) =>
	Object.entries(glob).map(([path, css]) => [path.split('/').slice(2).join('/'), css] as const);

const themeFiles = files(
	import.meta.glob('./themes/*/index.css', { query: '?raw', import: 'default', eager: true })
);
const modeFiles = files(
	import.meta.glob('./modes/*.css', { query: '?raw', import: 'default', eager: true })
);

const themeTokens = ['--color-on-accent', '--bg-primary', '--bg-secondary', '--bg-destructive'];

const modeTokens = [
	'color-scheme',
	'--color-ink',
	'--color-ink-inverse',
	'--color-muted',
	'--color-required',
	'--bg-main',
	'--bg-canvas',
	'--bg-surface-muted',
	'--bg-disabled',
	'--bg-notice',
	'--bg-notice-error',
	'--bg-overlay'
];

const missing = (css: string, names: string[]) =>
	names.filter((name) => !new RegExp(`(^|[\\s{;])${name}\\s*:`).test(css));

describe('theme contract', () => {
	it.each(themeFiles)('%s defines every required theme token', (_file, css) => {
		expect(missing(css, themeTokens)).toEqual([]);
	});

	it.each(modeFiles)('%s defines every required mode token', (_file, css) => {
		expect(missing(css, modeTokens)).toEqual([]);
	});
});
