import '#lib/styles/index.css';
import { cdp, page, userEvent } from 'vitest/browser';
import { afterEach, beforeEach, describe, expect, it, vi, type MockInstance } from 'vitest';
import { render } from 'vitest-browser-svelte';
import { createRawSnippet } from 'svelte';

import { Tooltip } from '#lib/primitives';
import ToggleHarness from './harness/DialogToggle.test.svelte';
import SelectHarness from '#lib/primitives/form/select/tests/harness/SelectCustom.test.svelte';
import Harness from './harness/Exit.test.svelte';
import MenuHarness from '#lib/primitives/menu/tests/harness/Menu.test.svelte';

const copies = () => document.querySelectorAll('[data-exit-copy]');
const settled = (element: Element) => element.getAnimations({ subtree: true }).length === 0;
const isCopy = (node: unknown) =>
	node instanceof HTMLElement && node.hasAttribute('data-exit-copy');

let animate: MockInstance<Element['animate']>;
const copiesFaded = () => animate.mock.contexts.filter(isCopy).length;
const fadedText = () =>
	animate.mock.contexts
		.filter(isCopy)
		.map((copy) => (copy as HTMLElement).textContent?.trim())
		.join('|');

beforeEach(async () => {
	await cdp().send('Emulation.setEmulatedMedia', {
		features: [{ name: 'prefers-reduced-motion', value: 'no-preference' }]
	});
	animate = vi.spyOn(Element.prototype, 'animate');
});

afterEach(async () => {
	await cdp().send('Emulation.setEmulatedMedia', { features: [] });
	vi.restoreAllMocks();
	document.documentElement.style.removeProperty('--duration-overlay');
	document.body.replaceChildren();
});

describe('Popover exit', () => {
	const open = async () => {
		render(Harness);
		await page.getByRole('button', { name: 'Filters' }).click();
		await expect.element(page.getByText('Popover body')).toBeVisible();
	};
	const panel = () => document.querySelector<HTMLElement>('[role="dialog"][popover]')!;

	const closers: [string, () => Promise<void>][] = [
		['Escape', () => userEvent.keyboard('{Escape}')],
		['a click on the trigger', () => page.getByRole('button', { name: 'Filters' }).click()],
		['a click outside', () => page.getByRole('button', { name: 'Elsewhere' }).click()],
		['its own open state', () => page.getByRole('button', { name: 'Apply' }).click()]
	];

	it.each(closers)('closes, fades a copy out and leaves nothing behind on %s', async (_, close) => {
		await open();
		await close();

		await expect.poll(() => panel().matches(':popover-open')).toBe(false);
		await expect.poll(copiesFaded).toBeGreaterThan(0);
		expect(fadedText()).toContain('Popover body');
		await expect.poll(() => copies().length, { timeout: 2000 }).toBe(0);
		expect(page.getByText('Popover body').elements()).toHaveLength(0);
	});

	it('keeps the copy where the popover was', async () => {
		await open();
		await expect.poll(() => settled(panel())).toBe(true);
		const before = panel().getBoundingClientRect();
		const inserted: HTMLElement[] = [];
		const watcher = new MutationObserver((records) => {
			for (const record of records) {
				for (const node of record.addedNodes) if (isCopy(node)) inserted.push(node as HTMLElement);
			}
		});
		watcher.observe(document.body, { childList: true, subtree: true });

		await userEvent.keyboard('{Escape}');

		await expect.poll(() => inserted.length).toBe(1);
		watcher.disconnect();
		expect(parseFloat(inserted[0].style.left)).toBeCloseTo(before.left, 0);
		expect(parseFloat(inserted[0].style.top)).toBeCloseTo(before.top, 0);
		expect(parseFloat(inserted[0].style.width)).toBeCloseTo(before.width, 0);
	});

	it('never paints a frame with neither the popover nor its copy visible', async () => {
		await open();
		await expect.poll(() => settled(panel())).toBe(true);

		const problems: string[] = [];
		let phase: 'open' | 'closing' | 'done' = 'open';
		let running = true;
		let frames = 0;
		const sample = () => {
			if (!running) return;

			const copy = document.querySelector<HTMLElement>('[data-exit-copy]');
			const popoverShown = panel().matches(':popover-open');

			if (phase === 'open' && !popoverShown) phase = 'closing';
			if (phase === 'closing') {
				frames += 1;
				if (copy === null && frames === 1) problems.push('no copy on the first frame');
				if (copy === null && frames > 1) phase = 'done';
				if (copy !== null) {
					const style = getComputedStyle(copy);
					const visible = style.display !== 'none' && Number(style.opacity) > 0;
					if (!visible) problems.push(`frame ${frames}: copy hidden`);
				}
			}
			requestAnimationFrame(sample);
		};
		requestAnimationFrame(sample);

		await userEvent.keyboard('{Escape}');
		await expect.poll(() => phase, { timeout: 2000 }).toBe('done');
		running = false;

		expect(problems).toEqual([]);
		expect(frames).toBeGreaterThan(3);
	});
});

describe('Tooltip exit', () => {
	const trigger = createRawSnippet<[{ describedby: string }]>((args) => ({
		render: () => `<button type="button" aria-describedby="${args().describedby}">Publish</button>`
	}));
	const children = createRawSnippet(() => ({ render: () => '<span>Publish it</span>' }));
	const tip = () => document.querySelector<HTMLElement>('[role="tooltip"][popover]')!;
	const hover = () => page.getByRole('button', { name: 'Publish' }).hover();

	it('fades out when the pointer leaves, then leaves nothing behind', async () => {
		render(Tooltip, { trigger, children });
		await hover();
		await expect.poll(() => tip().matches(':popover-open')).toBe(true);

		await userEvent.unhover(page.getByRole('button', { name: 'Publish' }).element());

		await expect.poll(() => tip().matches(':popover-open')).toBe(false);
		await expect.poll(copiesFaded).toBeGreaterThan(0);
		expect(fadedText()).toContain('Publish it');
		await expect.poll(() => copies().length, { timeout: 2000 }).toBe(0);
	});

	it('fades out on Escape and shows again afterwards', async () => {
		render(Tooltip, { trigger, children });
		page.getByRole('button', { name: 'Publish' }).element().focus();
		await expect.poll(() => tip().matches(':popover-open')).toBe(true);
		await userEvent.keyboard('{Escape}');

		await expect.poll(copiesFaded).toBeGreaterThan(0);
		await expect.poll(() => copies().length, { timeout: 2000 }).toBe(0);

		page.getByRole('button', { name: 'Publish' }).element().blur();
		page.getByRole('button', { name: 'Publish' }).element().focus();
		await expect.poll(() => tip().matches(':popover-open')).toBe(true);
	});
});

describe('Menu exit', () => {
	const menu = () => document.querySelector<HTMLElement>('[role="menu"][popover]')!;
	const open = async () => {
		render(MenuHarness);
		await page.getByRole('button', { name: 'Actions' }).click();
		await expect.poll(() => menu().matches(':popover-open')).toBe(true);
	};

	const closers: [string, () => Promise<void>][] = [
		['Escape', () => userEvent.keyboard('{Escape}')],
		['a click on the trigger', () => page.getByRole('button', { name: 'Actions' }).click()],
		['a click outside', () => page.getByRole('button', { name: 'Before' }).click()],
		['choosing an item', () => page.getByRole('menuitem', { name: 'Edit' }).click()]
	];

	it.each(closers)('fades its items out, then leaves nothing behind on %s', async (_, close) => {
		await open();
		await close();

		await expect.poll(() => menu().matches(':popover-open')).toBe(false);
		await expect.poll(copiesFaded).toBeGreaterThan(0);
		expect(fadedText()).toContain('Edit');
		expect(fadedText()).toContain('Delete');
		await expect.poll(() => copies().length, { timeout: 2000 }).toBe(0);
	});
});

describe('Dialog exit', () => {
	const open = async () => {
		render(Harness);
		await page.getByRole('button', { name: 'Open dialog' }).click();
		await expect.element(page.getByText('Dialog body')).toBeVisible();
	};
	const openAndSettle = async () => {
		await open();
		await expect.poll(() => settled(dialog())).toBe(true);
	};
	const dialog = () => document.querySelector<HTMLDialogElement>('dialog')!;

	const closers: [string, () => Promise<void>][] = [
		['Escape', () => userEvent.keyboard('{Escape}')],
		['its own open state', () => page.getByRole('button', { name: 'Done' }).click()]
	];

	it.each(closers)('stays modal while it fades out, then closes on %s', async (_, close) => {
		document.documentElement.style.setProperty('--duration-overlay', '600ms');
		await openAndSettle();
		await close();

		await expect.poll(() => dialog().hasAttribute('data-closing')).toBe(true);
		expect(dialog().open).toBe(true);
		expect(dialog().matches(':modal')).toBe(true);

		await expect.poll(() => dialog().open, { timeout: 2000 }).toBe(false);
		expect(dialog().hasAttribute('data-closing')).toBe(false);
		expect(page.getByText('Dialog body').elements()).toHaveLength(0);
	});

	it('closes cleanly when dismissed while it is still fading in', async () => {
		await open();
		await userEvent.keyboard('{Escape}');

		await expect.poll(() => dialog().open, { timeout: 2000 }).toBe(false);
		expect(dialog().hasAttribute('data-closing')).toBe(false);
		expect(page.getByText('Dialog body').elements()).toHaveLength(0);
	});

	it('stays open when it is reopened while it is still fading out', async () => {
		document.documentElement.style.setProperty('--duration-overlay', '400ms');
		render(ToggleHarness);
		await expect.element(page.getByText('Dialog body')).toBeVisible();
		await expect.poll(() => settled(dialog())).toBe(true);

		(page.getByTestId('close').element() as HTMLElement).click();
		await expect.poll(() => dialog().hasAttribute('data-closing')).toBe(true);
		(page.getByTestId('reopen').element() as HTMLElement).click();
		await new Promise((resolve) => setTimeout(resolve, 900));

		expect(dialog().open).toBe(true);
		expect(dialog().hasAttribute('data-closing')).toBe(false);
		await expect.element(page.getByText('Dialog body')).toBeVisible();
	});

	it('opens again after closing', async () => {
		await openAndSettle();
		await userEvent.keyboard('{Escape}');
		await expect.poll(() => dialog().open, { timeout: 2000 }).toBe(false);

		await page.getByRole('button', { name: 'Open dialog' }).click();

		await expect.element(page.getByText('Dialog body')).toBeVisible();
		expect(dialog().open).toBe(true);
	});

	it('closes at once when motion is reduced', async () => {
		document.documentElement.style.setProperty('--duration-overlay', '0s');
		await open();
		await userEvent.keyboard('{Escape}');

		await expect.poll(() => dialog().open, { timeout: 500 }).toBe(false);
	});
});

describe('Select list exit', () => {
	const trigger = () => page.getByRole('combobox', { name: 'Status' });
	const list = () => document.querySelector<HTMLElement>('.panel')!;
	const isShown = () => list().matches(':popover-open');
	const open = async () => {
		render(SelectHarness);
		await trigger().click();
		await expect.poll(isShown).toBe(true);
	};

	const closers: [string, () => Promise<void>][] = [
		['a click on the trigger', () => trigger().click()],
		['Escape', () => userEvent.keyboard('{Escape}')],
		['choosing an item', () => page.getByRole('option', { name: /221 All/ }).click()]
	];

	it.each(closers)('fades out, then hides the list on %s', async (_, close) => {
		await open();
		await close();

		await expect.poll(isShown).toBe(false);
		await expect.poll(() => copies().length).toBeGreaterThan(0);
		expect(fadedText()).toContain('221 All');
		await expect.poll(() => copies().length, { timeout: 2000 }).toBe(0);
	});

	it('shows the options as soon as it opens', async () => {
		await open();

		expect(page.getByRole('option').elements().length).toBeGreaterThan(0);
	});
});
