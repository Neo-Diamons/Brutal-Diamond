import { page } from 'vitest/browser';
import { describe, expect, it } from 'vitest';
import { render } from 'vitest-browser-svelte';
import '#lib/styles/index.css';
import Harness from '#lib/primitives/layout/tests/harness/Layout.test.svelte';
import { sidebar, rail, toggle } from './helpers';

const collapsedSidebar = () => page.getByTestId('sidebar');

describe('narrow shell', () => {
	it('keeps the rail at the side and floats the open sidebar after it', async () => {
		render(Harness, { width: '24rem' });

		await expect.element(sidebar()).toBeVisible();
		const side = sidebar().element().getBoundingClientRect();
		const railBox = rail().element().getBoundingClientRect();
		const main = page.getByRole('main').element().getBoundingClientRect();

		expect(railBox.height).toBeGreaterThan(railBox.width);
		expect(Math.round(side.top)).toBe(Math.round(main.top));
		expect(side.left).toBeGreaterThanOrEqual(railBox.right - 1);
		expect(main.left).toBeLessThanOrEqual(railBox.right + 1);
	});

	it('still collapses and expands the sidebar with the toggle', async () => {
		render(Harness, { width: '24rem', railToggle: true });

		await toggle().click();
		await expect.element(collapsedSidebar()).not.toBeVisible();
		await toggle().click();

		await expect.element(sidebar()).toBeVisible();
	});

	it('closes the floating sidebar when the content beside it is clicked', async () => {
		render(Harness, { width: '24rem', railToggle: true });
		await expect.element(sidebar()).toBeVisible();

		const panel = sidebar().element().getBoundingClientRect();
		const scrim = document.querySelector<HTMLElement>('.scrim')!;
		const box = scrim.getBoundingClientRect();
		expect(box.right).toBeGreaterThan(panel.right);
		scrim.click();

		await expect.element(toggle()).toHaveAttribute('aria-expanded', 'false');
	});

	it('has no scrim on a wide shell', async () => {
		render(Harness, { width: '64rem' });
		const scrim = document.querySelector<HTMLElement>('.scrim')!;
		expect(getComputedStyle(scrim).display).toBe('none');
	});

	it('floats the sidebar over the main content instead of squeezing it', async () => {
		render(Harness, { width: '30rem' });

		const main = page.getByRole('main').element().getBoundingClientRect();
		const panel = sidebar().element().getBoundingClientRect();

		expect(panel.width).toBeGreaterThan(0);
		expect(Math.round(main.width)).toBeGreaterThan(Math.round(panel.width));
	});

	it('keeps the sidebar inside a shell narrower than its width', async () => {
		render(Harness, { width: '18rem' });

		const shell = page.getByRole('main').element().parentElement!.getBoundingClientRect();
		const panel = sidebar().element().getBoundingClientRect();

		expect(panel.left).toBeGreaterThanOrEqual(shell.left);
		expect(panel.right).toBeLessThanOrEqual(shell.right + 1);
	});
});

describe('narrow shell edge cases', () => {
	const scrim = () => document.querySelector<HTMLElement>('.scrim')!;
	const resize = (width: string) => {
		(rail().element().closest('[style*="width"]') as HTMLElement).style.width = width;
	};

	it('floats the sidebar just under 40rem and sits beside it from 40rem', async () => {
		render(Harness, { width: '39.9rem' });
		expect(getComputedStyle(scrim()).display).toBe('block');

		resize('40rem');
		await expect.poll(() => getComputedStyle(scrim()).display).toBe('none');

		resize('39.9rem');
		await expect.poll(() => getComputedStyle(scrim()).display).toBe('block');
	});

	it('squeezes the main area on a wide shell instead of floating over it', async () => {
		render(Harness, { width: '64rem' });

		const main = page.getByRole('main').element().getBoundingClientRect();
		const panel = sidebar().element().getBoundingClientRect();

		expect(main.left).toBeGreaterThanOrEqual(panel.right - 1);
	});

	it('shows no scrim while the sidebar is closed', async () => {
		render(Harness, { width: '24rem', open: false });

		expect(getComputedStyle(scrim()).display).toBe('none');
	});

	it('shows the scrim again when the sidebar is reopened', async () => {
		render(Harness, { width: '24rem', open: false });

		await page.getByRole('button', { name: 'Set open' }).click();

		expect(getComputedStyle(scrim()).display).toBe('block');
	});

	it('keeps the scrim out of the accessibility tree and the tab order', async () => {
		render(Harness, { width: '24rem' });

		expect(scrim().getAttribute('aria-hidden')).toBe('true');
		expect(scrim().tabIndex).toBe(-1);
		expect(page.getByRole('button', { name: '' }).elements()).toHaveLength(0);
	});

	it('paints the scrim with --layout-scrim-bg', async () => {
		render(Harness, { width: '24rem' });

		page.getByTestId('root').element().style.setProperty('--layout-scrim-bg', 'rgb(1, 2, 3)');

		await expect.poll(() => getComputedStyle(scrim()).backgroundColor).toBe('rgb(1, 2, 3)');
	});

	it('closes the sidebar for good: another click on the scrim area does nothing', async () => {
		render(Harness, { width: '24rem' });

		scrim().click();
		await expect.element(page.getByTestId('open')).toHaveTextContent('false');
		scrim().click();

		await expect.element(page.getByTestId('open')).toHaveTextContent('false');
	});
});

describe('regions mounted and unmounted', () => {
	it('keeps the toggle tied to the sidebar when the rail goes away', async () => {
		render(Harness, { railToggle: false });

		await page.getByRole('button', { name: 'Remove rail' }).click();

		await expect.element(toggle()).toHaveAttribute('aria-controls', sidebar().element().id);
	});

	it('ties the toggle back to the rail when the sidebar goes away', async () => {
		render(Harness);

		await page.getByRole('button', { name: 'Remove sidebar' }).click();

		await expect.element(toggle()).toHaveAttribute('aria-controls', rail().element().id);
	});

	it('drops aria-controls from the rail items when the sidebar goes away', async () => {
		render(Harness);

		await page.getByRole('button', { name: 'Remove sidebar' }).click();

		await expect
			.element(page.getByRole('button', { name: 'Inbox' }))
			.not.toHaveAttribute('aria-controls');
	});

	it('still selects a section of the rail after the sidebar goes away', async () => {
		render(Harness);

		await page.getByRole('button', { name: 'Remove sidebar' }).click();
		await page.getByRole('button', { name: 'Projects' }).click();

		await expect.element(page.getByTestId('section')).toHaveTextContent('projects');
	});
});
