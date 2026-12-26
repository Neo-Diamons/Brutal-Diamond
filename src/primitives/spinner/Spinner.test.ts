import { cdp, page } from 'vitest/browser';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { render } from 'vitest-browser-svelte';

import '#lib/styles/index.css';
import '#lib/styles/theming/themes/neo-brutalism/index.css';
import '#lib/styles/theming/themes/outline/index.css';
import '#lib/styles/theming/modes/dark.css';
import { MODES, THEMES, setMode, setTheme } from '#lib/styles/theming/theme';
import { contrast, token } from '#lib/testing/contrast';
import { setMessages } from '#lib/utils/messages.svelte';
import Spinner from './Spinner.svelte';

const spinner = () => page.getByRole('status');
const ring = () => spinner().element().querySelector('[aria-hidden="true"]')!;

afterEach(async () => {
	setMessages({});
	delete document.documentElement.dataset.theme;
	delete document.documentElement.dataset.mode;
	await cdp().send('Emulation.setEmulatedMedia', { features: [] });
});

describe('Spinner', () => {
	it('announces itself as loading by default', async () => {
		render(Spinner);

		await expect.element(page.getByRole('status', { name: 'Loading' })).toBeVisible();
	});

	it('takes a custom accessible name', async () => {
		render(Spinner, { messages: { label: 'Saving' } });

		await expect.element(page.getByRole('status', { name: 'Saving' })).toBeVisible();
	});

	it('is square and grows with its size', async () => {
		const screen = await render(Spinner, { size: 'sm' });
		const small = spinner().element().getBoundingClientRect();

		await screen.rerender({ size: 'lg' });
		const large = spinner().element().getBoundingClientRect();

		expect(small.width).toBe(small.height);
		expect(large.width).toBeGreaterThan(small.width);
	});

	it('is round', async () => {
		render(Spinner);

		expect(getComputedStyle(spinner().element()).borderTopLeftRadius).toBe('50%');
	});

	it('merges a custom class and native attributes', async () => {
		render(Spinner, { class: 'extra', id: 'busy' });

		await expect.element(spinner()).toHaveClass('extra', 'spinner');
		await expect.element(spinner()).toHaveAttribute('id', 'busy');
	});

	it('lets a consumer restyle it through its tokens', async () => {
		render(Spinner, { style: '--spinner-color: rgb(255, 0, 0)' });

		expect(getComputedStyle(spinner().element()).borderTopColor).toBe('rgb(255, 0, 0)');
	});
});

describe('Spinner with `showLabel`', () => {
	it('shows no text without it', async () => {
		render(Spinner);

		await expect.element(spinner()).toHaveTextContent('');
	});

	it('shows the default label', async () => {
		render(Spinner, { showLabel: true });
		const status = page.getByRole('status', { name: 'Loading' });

		await expect.element(status.getByText('Loading')).toBeVisible();
	});

	it('shows a custom label and takes it as its name', async () => {
		render(Spinner, { showLabel: true, messages: { label: 'Saving' } });
		const status = page.getByRole('status', { name: 'Saving' });

		await expect.element(status.getByText('Saving')).toBeVisible();
	});

	it('shows the app-wide label', async () => {
		setMessages({ spinner: { label: 'Chargement' } });
		render(Spinner, { showLabel: true });

		await expect.element(spinner().getByText('Chargement')).toBeVisible();
	});

	it('puts the label below the ring, centred on it', async () => {
		render(Spinner, { showLabel: true, messages: { label: 'Saving your changes' } });
		const circle = ring().getBoundingClientRect();
		const label = spinner().getByText('Saving your changes').element().getBoundingClientRect();

		expect(label.top).toBeGreaterThan(circle.bottom);
		expect(label.left + label.width / 2).toBeCloseTo(circle.left + circle.width / 2, 0);
	});

	it('keeps a square ring that grows with its size', async () => {
		const screen = await render(Spinner, { showLabel: true, size: 'sm' });
		const small = ring().getBoundingClientRect();

		await screen.rerender({ size: 'lg' });
		const large = ring().getBoundingClientRect();

		expect(small.width).toBe(small.height);
		expect(large.width).toBe(large.height);
		expect(large.width).toBeGreaterThan(small.width);
	});

	it('merges a custom class and native attributes on the status', async () => {
		render(Spinner, { showLabel: true, class: 'extra', id: 'busy' });

		await expect.element(spinner()).toHaveClass('extra');
		await expect.element(spinner()).toHaveAttribute('id', 'busy');
	});

	it('lets a consumer restyle the ring through its tokens', async () => {
		render(Spinner, { showLabel: true, style: '--spinner-color: rgb(255, 0, 0)' });

		expect(getComputedStyle(ring()).borderTopColor).toBe('rgb(255, 0, 0)');
	});

	it('turns the ring and not the label', async () => {
		render(Spinner, { showLabel: true });

		expect(getComputedStyle(ring()).animationName).toBe('spinner-rotate');
		expect(getComputedStyle(spinner().element()).animationName).toBe('none');
	});

	it('can be toggled', async () => {
		const screen = await render(Spinner);

		await screen.rerender({ showLabel: true });
		await expect.element(spinner().getByText('Loading')).toBeVisible();

		await screen.rerender({ showLabel: false });
		await expect.element(spinner()).toHaveTextContent('');
	});
});

describe('Spinner in a button', () => {
	it('is as tall as the text at the small size', async () => {
		render(Spinner, { size: 'sm' });
		const box = spinner().element().getBoundingClientRect();
		const fontSize = parseFloat(getComputedStyle(spinner().element()).fontSize);

		expect(box.height).toBe(fontSize);
	});
});

describe('Spinner colour', () => {
	it('is coloured, not the ink colour', async () => {
		render(Spinner);

		expect(getComputedStyle(spinner().element()).borderTopColor).toBe(token('--bg-primary'));
	});
});

describe.each([
	['disabled', ''],
	['aria-disabled', 'true']
])('Spinner inside a `%s` element', (attribute, value) => {
	let button: HTMLButtonElement;

	beforeEach(() => {
		button = document.body.appendChild(document.createElement('button'));
		button.setAttribute(attribute, value);
	});

	afterEach(() => button.remove());

	it.each([false, true])('has a muted arc with `showLabel` set to %s', async (showLabel) => {
		await render(Spinner, { props: { showLabel }, target: button });
		const arc = showLabel ? ring() : spinner().element();

		expect(getComputedStyle(arc).borderTopColor).toBe(token('--color-disabled'));
	});
});

describe('Spinner motion', () => {
	const setMotion = (value: 'reduce' | 'no-preference') =>
		cdp().send('Emulation.setEmulatedMedia', {
			features: [{ name: 'prefers-reduced-motion', value }]
		});

	const duration = () => parseFloat(getComputedStyle(spinner().element()).animationDuration);

	it('rotates', async () => {
		await setMotion('no-preference');
		render(Spinner);

		expect(getComputedStyle(spinner().element()).animationName).toBe('spinner-rotate');
	});

	it('turns more slowly when the user prefers reduced motion', async () => {
		await setMotion('no-preference');
		const screen = await render(Spinner);
		const normal = duration();
		screen.unmount();

		await setMotion('reduce');
		render(Spinner);

		expect(duration()).toBeGreaterThan(normal);
	});
});

describe.each(THEMES)('Spinner in the %s theme', (theme) => {
	describe.each(MODES)('and the %s mode', (mode) => {
		beforeEach(async () => {
			await setTheme(theme);
			await setMode(mode);
		});

		it('keeps its arc visible against the surface', async () => {
			render(Spinner);
			const arc = getComputedStyle(spinner().element()).borderTopColor;

			expect(contrast(arc, token('--bg-main'))).toBeGreaterThanOrEqual(1.5);
		});
	});
});
