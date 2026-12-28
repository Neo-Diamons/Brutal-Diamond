/// <reference types="vite/client" />
import { afterEach, describe, expect, it, vi } from 'vitest';

import '#lib/styles/index.css';
import '#lib/testing/themes';
import '@fontsource-variable/karla';
import { themes } from './registry';
import {
	MODES,
	followSystemMode,
	getAppearance,
	getMode,
	getTheme,
	getThemeMode,
	isTheme,
	registerTheme,
	setAppearance,
	setMode,
	setTheme,
	themeOptions,
	type Theme
} from './theme';

const failingTheme = (): Theme => {
	const name = 'failing' as Theme;
	const load = () => Promise.reject(new Error('offline'));
	registerTheme(name, { label: 'Failing', mode: 'light', load });
	return name;
};

afterEach(() => {
	vi.restoreAllMocks();
	delete document.documentElement.dataset.theme;
	delete document.documentElement.dataset.mode;
});

describe('theme', () => {
	it('ships no loader, so that unused themes stay out of an app', () => {
		expect(Object.values(themes).filter((theme) => 'load' in theme)).toEqual([]);
	});

	it('defaults to base', () => {
		expect(getTheme()).toBe('base');
	});

	it('switches the page to the imported outline styles', async () => {
		await setTheme('outline');

		expect(getTheme()).toBe('outline');
		expect(document.documentElement.dataset.theme).toBe('outline');
		expect(getComputedStyle(document.documentElement).getPropertyValue('--color-ink').trim()).toBe(
			'oklch(0.96 0 0)'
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

	it('keeps a custom theme when the mode changes', async () => {
		const root = document.createElement('div');
		root.dataset.theme = 'mine';

		await setMode('dark', root);
		expect(root.dataset.theme).toBe('mine');
		expect(root.dataset.mode).toBe('dark');

		await setMode(null, root);
		expect(root.dataset.theme).toBe('mine');
		expect(root.dataset.mode).toBe('light');
	});

	it('registers a custom theme once, with its default mode and loader', async () => {
		const name = 'registered' as Theme;
		const load = vi.fn(async () => {});
		registerTheme(name, { label: 'Old', mode: 'light' });
		registerTheme(name, { label: 'Registered', mode: 'dark', load });
		const root = document.createElement('div');

		await setTheme(name, root);

		expect(isTheme(name)).toBe(true);
		expect(getThemeMode(name)).toBe('dark');
		expect(themeOptions.filter(({ value }) => value === name)).toEqual([
			{ value: name, label: 'Registered' }
		]);
		expect(load).toHaveBeenCalledOnce();
		expect(getTheme(root)).toBe(name);
		expect(root.dataset.mode).toBe('dark');
	});

	it('sets and reports the theme and the mode at once', async () => {
		const root = document.createElement('div');
		const done = setAppearance({ theme: 'outline', mode: 'light' }, root);

		expect(getAppearance(root)).toEqual({ theme: 'outline', mode: 'light' });
		await done;
		expect(root.dataset.theme).toBe('outline');
		expect(root.dataset.mode).toBe('light');

		await setAppearance({ mode: null }, root);
		expect(getAppearance(root)).toEqual({ theme: 'outline', mode: null });
		expect(root.dataset.mode).toBe('dark');
	});

	it('keeps what is passed as undefined', async () => {
		const root = document.createElement('div');
		await setAppearance({ theme: 'outline', mode: 'light' }, root);

		await setAppearance({ theme: undefined, mode: undefined }, root);

		expect(getAppearance(root)).toEqual({ theme: 'outline', mode: 'light' });
		expect(root.dataset.theme).toBe('outline');
		expect(root.dataset.mode).toBe('light');
	});

	it('follows the system until another mode is chosen', async () => {
		const listeners = new Set<() => void>();
		const query = {
			matches: true,
			addEventListener: (_: string, fn: () => void) => listeners.add(fn),
			removeEventListener: (_: string, fn: () => void) => listeners.delete(fn)
		};
		vi.spyOn(window, 'matchMedia').mockReturnValue(query as unknown as MediaQueryList);
		const root = document.createElement('div');

		await setAppearance({ mode: 'system' }, root);
		expect(getAppearance(root).mode).toBe('system');
		expect(root.dataset.mode).toBe('dark');

		await setMode('light', root);
		expect(listeners.size).toBe(0);
		expect(getAppearance(root).mode).toBe('light');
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

	it('ignores the stop of an earlier follow', async () => {
		const root = document.createElement('div');
		const stop = followSystemMode(root);
		await setMode('dark', root);
		followSystemMode(root);

		stop();

		expect(getAppearance(root).mode).toBe('system');
		await setMode(null, root);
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
		const name = failingTheme();
		const root = document.createElement('div');

		await expect(setTheme(name, root)).rejects.toThrow('offline');

		expect(getTheme(root)).toBe('base');
		expect(root.dataset.theme).toBeUndefined();
	});

	it('falls back to the last applied choice after a failed load', async () => {
		const name = failingTheme();
		const root = document.createElement('div');
		await setTheme('base', root);

		await expect(setTheme(name, root)).rejects.toThrow('offline');
		await setMode('dark', root);

		expect(getTheme(root)).toBe('base');
		expect(getMode(root)).toBe('dark');
	});

	it('keeps following the system when a theme chosen with it fails to load', async () => {
		const name = failingTheme();
		const root = document.createElement('div');

		await expect(setAppearance({ theme: name, mode: 'system' }, root)).rejects.toThrow('offline');

		expect(getAppearance(root)).toEqual({ theme: 'base', mode: 'system' });
		await setMode(null, root);
	});

	it('swallows a failed load while following the system', async () => {
		const listeners = new Set<() => unknown>();
		const query = {
			matches: true,
			addEventListener: (_: string, fn: () => unknown) => listeners.add(fn),
			removeEventListener: (_: string, fn: () => unknown) => listeners.delete(fn)
		};
		vi.spyOn(window, 'matchMedia').mockReturnValue(query as unknown as MediaQueryList);
		const root = document.createElement('div');
		root.dataset.theme = failingTheme();

		const stop = followSystemMode(root);
		await new Promise((resolve) => setTimeout(resolve));
		listeners.forEach((listener) => listener());
		await new Promise((resolve) => setTimeout(resolve));

		expect(getAppearance(root).mode).toBe('system');
		expect(root.dataset.mode).toBeUndefined();
		stop();
	});

	it('reports the defaults for a theme it does not know', () => {
		const root = document.createElement('div');
		root.dataset.theme = 'nope';

		expect(getAppearance(root)).toEqual({ theme: 'base', mode: null });
		expect(getThemeMode('nope' as Theme)).toBe('light');
	});

	it('does not clobber a newer choice when an older load fails', async () => {
		const name = failingTheme();
		const failing = setTheme(name);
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
