import { page, userEvent } from 'vitest/browser';
import { describe, expect, it } from 'vitest';
import { render } from 'vitest-browser-svelte';
import { createRawSnippet } from 'svelte';

import '#lib/styles/index.css';
import DrawerHarness from './harness/Drawer.test.svelte';

const text = (value: string) => createRawSnippet(() => ({ render: () => `<span>${value}</span>` }));

describe('Drawer', () => {
	it('is collapsed by default', async () => {
		render(DrawerHarness, { label: 'Filters', body: text('Body') });

		await expect
			.element(page.getByRole('button', { name: 'Filters' }))
			.toHaveAttribute('aria-expanded', 'false');
		await expect.element(page.getByText('Body')).not.toBeVisible();
	});

	it('can start open', async () => {
		render(DrawerHarness, { label: 'Filters', open: true, body: text('Body') });

		await expect.element(page.getByText('Body')).toBeVisible();
		await expect.element(page.getByRole('region', { name: 'Filters' })).toBeVisible();
	});

	it('opens and closes on click', async () => {
		render(DrawerHarness, { label: 'Filters', body: text('Body') });
		const tab = page.getByRole('button', { name: 'Filters' });

		await tab.click();
		await expect.element(page.getByText('Body')).toBeVisible();
		await expect.element(tab).toHaveAttribute('aria-expanded', 'true');

		await tab.click();
		await expect.element(page.getByText('Body')).not.toBeVisible();
	});

	it('closes on Escape', async () => {
		render(DrawerHarness, { label: 'Filters', open: true, body: text('Body') });
		page.getByRole('button', { name: 'Filters' }).element().focus();

		await userEvent.keyboard('{Escape}');

		await expect.element(page.getByText('Body')).not.toBeVisible();
	});

	it('does not toggle when disabled', async () => {
		render(DrawerHarness, { label: 'Filters', disabled: true, body: text('Body') });
		const tab = page.getByRole('button', { name: 'Filters' });

		await expect.element(tab).toBeDisabled();
		(tab.element() as HTMLElement).click();

		await expect.element(page.getByText('Body')).not.toBeVisible();
	});

	it('does not close on Escape when disabled', async () => {
		render(DrawerHarness, { label: 'Filters', open: true, disabled: true, body: text('Body') });
		const panel = page.getByRole('region', { name: 'Filters' }).element();

		panel.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));

		await expect.element(page.getByText('Body')).toBeVisible();
	});

	it('docks to the chosen side', async () => {
		render(DrawerHarness, { label: 'Filters', orientation: 'left', body: text('Body') });
		const drawer = page.getByRole('button', { name: 'Filters' }).element().closest('.drawer')!;

		expect(drawer.getBoundingClientRect().left).toBe(0);
	});

	it('moves the tab inward when it opens', async () => {
		render(DrawerHarness, { label: 'Filters', body: text('Body') });
		const tab = page.getByRole('button', { name: 'Filters' });
		const closedLeft = tab.element().getBoundingClientRect().left;

		await tab.click();

		await expect.poll(() => tab.element().getBoundingClientRect().left).toBeLessThan(closedLeft);
	});

	it('keeps the tab size when it opens', async () => {
		render(DrawerHarness, { label: 'Filters', body: text('Body') });
		const tab = page.getByRole('button', { name: 'Filters' });
		const closed = tab.element().getBoundingClientRect();

		await tab.click();

		await expect.poll(() => tab.element().getBoundingClientRect().width).toBe(closed.width);
		expect(tab.element().getBoundingClientRect().height).toBe(closed.height);
		expect(closed.height).toBe(
			page.getByRole('region', { includeHidden: true }).element().getBoundingClientRect().height
		);
	});

	it('stretches the tab to the height of tall content', async () => {
		const tall = createRawSnippet(() => ({
			render: () => '<div style="height: 300px">Body</div>'
		}));
		render(DrawerHarness, { label: 'Filters', open: true, body: tall });
		const tab = page.getByRole('button', { name: 'Filters' });
		const panel = page.getByRole('region', { name: 'Filters' });

		await expect
			.poll(() => tab.element().getBoundingClientRect().height)
			.toBe(panel.element().getBoundingClientRect().height);
		expect(tab.element().getBoundingClientRect().height).toBeGreaterThan(300);
	});

	it('docks to the top edge', async () => {
		render(DrawerHarness, { label: 'Top', orientation: 'top', body: text('Body') });
		const drawer = page.getByRole('button', { name: 'Top' }).element().closest('.drawer')!;

		expect(drawer.getBoundingClientRect().top).toBe(0);
	});

	it('docks to the bottom edge', async () => {
		render(DrawerHarness, { label: 'Bottom', orientation: 'bottom', body: text('Body') });
		const drawer = page.getByRole('button', { name: 'Bottom' }).element().closest('.drawer')!;

		expect(drawer.getBoundingClientRect().bottom).toBe(window.innerHeight);
	});

	it('opens a bottom drawer upward and moves the tab with it', async () => {
		render(DrawerHarness, { label: 'Filters', orientation: 'bottom', body: text('Body') });
		const tab = page.getByRole('button', { name: 'Filters' });
		const closedTop = tab.element().getBoundingClientRect().top;

		await tab.click();

		await expect.element(page.getByText('Body')).toBeVisible();
		await expect.poll(() => tab.element().getBoundingClientRect().top).toBeLessThan(closedTop);
	});

	it('joins the tab and the panel without a gap or a border on the touching edge', async () => {
		render(DrawerHarness, { label: 'Filters', open: true, body: text('Body') });
		const tab = page.getByRole('button', { name: 'Filters' }).element();
		const panel = page.getByRole('region', { name: 'Filters' }).element();

		await expect.poll(() => panel.getBoundingClientRect().right).toBe(window.innerWidth);
		expect(tab.getBoundingClientRect().right).toBe(panel.getBoundingClientRect().left);
		expect(getComputedStyle(panel).borderInlineEndWidth).toBe('0px');
		expect(getComputedStyle(panel).borderBlockStartWidth).not.toBe('0px');
		expect(getComputedStyle(tab).borderInlineEndWidth).toBe('0px');
		expect(getComputedStyle(panel, '::before').borderInlineStartWidth).not.toBe('0px');
	});

	it.each(['top', 'bottom'] as const)('leaves no gap at the %s edge when closed', async (side) => {
		render(DrawerHarness, { label: 'Filters', orientation: side, body: text('Body') });
		const tab = page.getByRole('button', { name: 'Filters' }).element();
		const rect = tab.getBoundingClientRect();

		const edge = side === 'top' ? 0 : window.innerHeight;
		const distance = side === 'top' ? rect.top - edge : edge - rect.bottom;
		expect(distance).toBe(0);
	});

	it.each(['right', 'bottom'] as const)(
		'fits small content when open on the %s side',
		async (side) => {
			render(DrawerHarness, { label: 'Filters', orientation: side, open: true, body: text('Hi') });
			const panel = page.getByRole('region', { name: 'Filters' }).element();

			await expect.poll(() => panel.getBoundingClientRect().width).toBeLessThan(200);
		}
	);

	it.each(['right', 'left', 'top', 'bottom'] as const)(
		'keeps the %s drawer size stable while opening',
		async (side) => {
			const long = createRawSnippet(() => ({
				render: () => '<p>A fairly long sentence that would wrap many times in a narrow box.</p>'
			}));
			render(DrawerHarness, { label: 'Filters', orientation: side, body: long });
			const tab = page.getByRole('button', { name: 'Filters' });
			const closed = tab.element().getBoundingClientRect();

			await tab.click();

			await expect.poll(() => tab.element().getBoundingClientRect().height).toBe(closed.height);
			expect(tab.element().getBoundingClientRect().width).toBe(closed.width);
		}
	);

	it.each([
		['right', 'borderInlineEndWidth'],
		['left', 'borderInlineStartWidth'],
		['top', 'borderBlockStartWidth'],
		['bottom', 'borderBlockEndWidth']
	] as const)('draws no border on the touching edge of the %s trigger', async (side, edge) => {
		render(DrawerHarness, { label: 'Filters', orientation: side, body: text('Body') });
		const tab = page.getByRole('button', { name: 'Filters' }).element();

		expect(getComputedStyle(tab)[edge]).toBe('0px');
		expect(
			getComputedStyle(tab).borderTopWidth + getComputedStyle(tab).borderInlineStartWidth
		).not.toBe('0px0px');
	});

	it('keeps the trigger joined to the content when hovered', async () => {
		render(DrawerHarness, { label: 'Filters', open: true, body: text('Body') });
		const tab = page.getByRole('button', { name: 'Filters' });
		const panel = page.getByRole('region', { name: 'Filters' }).element();
		const tabBefore = tab.element().getBoundingClientRect();
		const panelBefore = panel.getBoundingClientRect();
		const background = getComputedStyle(tab.element()).backgroundColor;

		await tab.hover();

		await expect.poll(() => getComputedStyle(tab.element()).backgroundColor).not.toBe(background);
		expect(tab.element().getBoundingClientRect()).toEqual(tabBefore);
		expect(panel.getBoundingClientRect()).toEqual(panelBefore);
	});

	it('colours the chevron like the label, including when disabled', async () => {
		render(DrawerHarness, { label: 'Filters', disabled: true, body: text('Body') });
		const tab = page.getByRole('button', { name: 'Filters' }).element();
		const chevron = tab.querySelector('.chevron')!;

		expect(getComputedStyle(chevron).borderBottomColor).toBe(getComputedStyle(tab).color);
	});

	it('renders a snippet title', async () => {
		render(DrawerHarness, { label: text('Rich title'), body: text('Body') });

		await expect.element(page.getByRole('button', { name: 'Rich title' })).toBeVisible();
	});

	it('is outline by default and paints each variant differently', async () => {
		const colours: string[] = [];
		for (const variant of ['outline', 'primary', 'secondary', 'destructive'] as const) {
			const view = await render(DrawerHarness, { label: 'Filters', variant, body: text('Body') });
			const tab = page.getByRole('button', { name: 'Filters' }).element();
			colours.push(getComputedStyle(tab).backgroundColor);
			view.unmount();
		}
		expect(colours[1]).not.toBe(colours[0]);
		expect(colours[3]).not.toBe(colours[1]);
	});

	it('hides the chevron on request', async () => {
		render(DrawerHarness, { label: 'Filters', chevron: false, body: text('Body') });
		const tab = page.getByRole('button', { name: 'Filters' }).element();

		expect(tab.querySelector('.chevron')).toBeNull();
	});

	it.each([
		['right', '--drawer-inset-start: 0; --drawer-inset-end: auto', 'top', 0],
		['right', '--drawer-inset-start: auto; --drawer-inset-end: 0', 'bottom', window.innerHeight],
		['bottom', '--drawer-inset-start: 0; --drawer-inset-end: auto', 'left', 0],
		['bottom', '--drawer-inset-start: auto; --drawer-inset-end: 0', 'right', window.innerWidth],
		['right', '--drawer-inset-start: 40px; --drawer-inset-end: auto', 'top', 40]
	] as const)('places the %s drawer with %s', async (orientation, style, edge, expected) => {
		render(DrawerHarness, { label: 'Filters', orientation, style, body: text('Body') });
		const drawer = page.getByRole('button', { name: 'Filters' }).element().closest('.drawer')!;

		expect(drawer.getBoundingClientRect()[edge]).toBe(expected);
	});

	it.each(['left', 'right'] as const)(
		'keeps an icon upright on the %s drawer unless rotateIcon is set',
		async (side) => {
			const icon = createRawSnippet(() => ({
				render: () => '<span><svg viewBox="0 0 24 24" width="24" height="24"></svg>Go</span>'
			}));
			const upright = await render(DrawerHarness, { label: icon, orientation: side });
			const svg = page.getByRole('button').element().querySelector('svg')!;
			const rect = svg.getBoundingClientRect();
			expect(rect.width).toBeCloseTo(rect.height);
			const base = getComputedStyle(svg).transform;
			upright.unmount();

			await render(DrawerHarness, { label: icon, orientation: side, rotateIcon: true });
			const turned = page.getByRole('button').element().querySelector('svg')!;

			expect(getComputedStyle(turned).transform).not.toBe(base);
		}
	);
});
