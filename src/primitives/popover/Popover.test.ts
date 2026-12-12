import '../../styles/index.css';
import { page, userEvent } from 'vitest/browser';
import { afterEach, describe, expect, it, onTestFinished, vi } from 'vitest';
import { render } from 'vitest-browser-svelte';
import { createRawSnippet } from 'svelte';

import { isDev } from '../utils/dev';
import Popover, { type PopoverPlacement } from './Popover.svelte';
import PlacementHarness from './PopoverPlacementHarness.test.svelte';

vi.mock('../utils/dev', { spy: true });

const trigger = createRawSnippet<[{ popovertarget: string; 'aria-expanded': boolean }]>((args) => ({
	render: () =>
		`<button type="button" popovertarget="${args().popovertarget}" aria-expanded="${args()['aria-expanded']}">Filters</button>`
}));
const children = createRawSnippet(() => ({ render: () => '<p>Popover body</p>' }));

afterEach(() => {
	vi.restoreAllMocks();
});

describe('Popover', () => {
	it('is closed until the trigger is used', async () => {
		render(Popover, { trigger, children, label: 'Filters' });
		await expect.element(page.getByText('Popover body')).not.toBeInTheDocument();

		await page.getByRole('button', { name: 'Filters' }).click();

		await expect.element(page.getByRole('dialog', { name: 'Filters' })).toBeVisible();
		await expect.element(page.getByText('Popover body')).toBeVisible();
	});

	it('closes on Escape', async () => {
		render(Popover, { trigger, children, label: 'Filters' });
		await page.getByRole('button', { name: 'Filters' }).click();
		await userEvent.keyboard('{Escape}');

		await expect.element(page.getByRole('dialog')).not.toBeInTheDocument();
	});

	it('closes on a click outside', async () => {
		render(Popover, { trigger, children, label: 'Filters' });
		const outside = document.body.appendChild(document.createElement('button'));
		outside.textContent = 'Outside';
		outside.style.marginTop = '20rem';
		await page.getByRole('button', { name: 'Filters' }).click();
		await page.getByRole('button', { name: 'Outside' }).click();

		await expect.element(page.getByRole('dialog')).not.toBeInTheDocument();
		outside.remove();
	});

	it('opens without a click when open is set', async () => {
		render(Popover, { open: true, trigger, children, label: 'Filters' });

		await expect.element(page.getByRole('dialog', { name: 'Filters' })).toBeVisible();
	});

	it('calls onclose when closed', async () => {
		const onclose = vi.fn();
		render(Popover, { trigger, children, label: 'Filters', onclose });
		await page.getByRole('button', { name: 'Filters' }).click();
		await userEvent.keyboard('{Escape}');

		await expect.poll(() => onclose.mock.calls.length).toBe(1);
	});

	it('is named by the element labelledby points to', async () => {
		render(Popover, {
			trigger,
			labelledby: 'pop-title',
			label: 'ignored',
			children: createRawSnippet(() => ({ render: () => '<h3 id="pop-title">Sorting</h3>' }))
		});
		await page.getByRole('button', { name: 'Filters' }).click();

		await expect.element(page.getByRole('dialog', { name: 'Sorting' })).toBeVisible();
	});

	it('warns in development when it has no accessible name', () => {
		const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});

		render(Popover, { trigger, children });

		expect(warn).toHaveBeenCalledWith(expect.stringContaining('label'));
	});

	it('stays silent outside development', () => {
		vi.mocked(isDev).mockReturnValue(false);
		const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});

		render(Popover, { trigger, children });

		expect(warn).not.toHaveBeenCalled();
	});
});

const NEAR = 1.5;
const trigger$ = () => page.getByRole('button', { name: 'Filters' });
const boxes = () => ({
	button: trigger$().element().getBoundingClientRect(),
	panel: page.getByRole('dialog').element().getBoundingClientRect()
});

async function openAt(placement: PopoverPlacement, spot?: string, triggerStyle?: string) {
	const { innerWidth: width, innerHeight: height } = window;
	onTestFinished(() => page.viewport(width, height));
	await page.viewport(1200, 800);
	render(PlacementHarness, { placement, spot, triggerStyle });
	await trigger$().click();
	await expect.element(page.getByRole('dialog')).toBeVisible();
	const panel = page.getByRole('dialog').element();
	await expect.poll(() => getComputedStyle(panel).transform).toBe('none');
	return boxes();
}

const placements: PopoverPlacement[] = [
	'top',
	'bottom',
	'left',
	'right',
	'top-start',
	'top-end',
	'bottom-start',
	'bottom-end',
	'left-start',
	'left-end',
	'right-start',
	'right-end'
];

describe('Popover placement', () => {
	it('aligns to the trigger itself, ignoring its bottom margin', async () => {
		const { button, panel } = await openAt('right-end', undefined, 'margin-bottom: 2rem');

		expect(Math.abs(panel.bottom - button.bottom)).toBeLessThan(NEAR);
	});

	it.each(placements)('puts the %s placement on its side of the trigger', async (placement) => {
		const { button, panel } = await openAt(placement);
		const [side] = placement.split('-');

		if (side === 'top') expect(panel.bottom).toBeLessThanOrEqual(button.top);
		if (side === 'bottom') expect(panel.top).toBeGreaterThanOrEqual(button.bottom);
		if (side === 'left') expect(panel.right).toBeLessThanOrEqual(button.left);
		if (side === 'right') expect(panel.left).toBeGreaterThanOrEqual(button.right);
	});

	it.each(placements)('aligns the %s placement along the trigger', async (placement) => {
		const { button, panel } = await openAt(placement);
		const [side, align] = placement.split('-');
		const isVertical = side === 'top' || side === 'bottom';
		const start = isVertical ? 'left' : 'top';
		const end = isVertical ? 'right' : 'bottom';
		const centre = (box: DOMRect) =>
			isVertical ? box.left + box.width / 2 : box.top + box.height / 2;

		if (align === 'start') expect(Math.abs(panel[start] - button[start])).toBeLessThan(NEAR);
		else if (align === 'end') expect(Math.abs(panel[end] - button[end])).toBeLessThan(NEAR);
		else expect(Math.abs(centre(panel) - centre(button))).toBeLessThan(NEAR);
	});

	it('flips a top popover below when there is no room above', async () => {
		const { button, panel } = await openAt('top', 'left: 50%; top: 0');

		expect(panel.top).toBeGreaterThanOrEqual(button.bottom);
	});

	it('flips a bottom popover above when there is no room below', async () => {
		const { button, panel } = await openAt('bottom', 'left: 50%; bottom: 0');

		expect(panel.bottom).toBeLessThanOrEqual(button.top);
	});

	it('flips a left popover to the right when there is no room on the left', async () => {
		const { button, panel } = await openAt('left', 'left: 0; top: 50%');

		expect(panel.left).toBeGreaterThanOrEqual(button.right);
	});

	it('flips a right popover to the left when there is no room on the right', async () => {
		const { button, panel } = await openAt('right', 'right: 0; top: 50%');

		expect(panel.right).toBeLessThanOrEqual(button.left);
	});

	it('flips a bottom-start popover above, keeping its alignment', async () => {
		const { button, panel } = await openAt('bottom-start', 'left: 50%; bottom: 0');

		expect(panel.bottom).toBeLessThanOrEqual(button.top);
		expect(Math.abs(panel.left - button.left)).toBeLessThan(NEAR);
	});

	it('flips a right-start popover to grow upward when there is no room below', async () => {
		const { button, panel } = await openAt('right-start', 'left: 20%; bottom: 0');

		expect(panel.left).toBeGreaterThanOrEqual(button.right);
		expect(Math.abs(panel.bottom - button.bottom)).toBeLessThan(NEAR);
	});

	it('flips a right-end popover to grow downward when there is no room above', async () => {
		const { button, panel } = await openAt('right-end', 'left: 20%; top: 0');

		expect(panel.left).toBeGreaterThanOrEqual(button.right);
		expect(Math.abs(panel.top - button.top)).toBeLessThan(NEAR);
	});

	it('flips a left-start popover to the right when there is no room on the left', async () => {
		const { button, panel } = await openAt('left-start', 'left: 0; top: 30%');

		expect(panel.left).toBeGreaterThanOrEqual(button.right);
		expect(Math.abs(panel.top - button.top)).toBeLessThan(NEAR);
	});

	it('flips a left-end popover to the right when there is no room on the left', async () => {
		const { button, panel } = await openAt('left-end', 'left: 0; top: 50%');

		expect(panel.left).toBeGreaterThanOrEqual(button.right);
		expect(Math.abs(panel.bottom - button.bottom)).toBeLessThan(NEAR);
	});
});
