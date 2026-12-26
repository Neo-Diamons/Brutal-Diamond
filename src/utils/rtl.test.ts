import { createRawSnippet } from 'svelte';
import { afterEach, beforeEach, describe, expect, it, onTestFinished, vi } from 'vitest';
import { cdp, page, userEvent } from 'vitest/browser';
import { render } from 'vitest-browser-svelte';

import '#lib/styles/index.css';
import '#lib/styles/theming/themes/neo-brutalism/index.css';
import { InputFile } from '#lib/primitives/form/input-file';
import { InputNumber } from '#lib/primitives/form/input-number';
import { Slider } from '#lib/primitives/form/slider';
import MenuHarness from '#lib/primitives/menu/MenuHarness.test.svelte';
import { Pagination } from '#lib/primitives/pagination';
import { Popover } from '#lib/primitives/popover';
import { Progress } from '#lib/primitives/progress';
import { Toaster, toaster } from '#lib/primitives/toast';
import SelectMultipleHarness from '#lib/primitives/form/select/SelectMultipleHarness.test.svelte';
import VideoPlayerHarness from '#lib/primitives/video/player/VideoPlayerHarness.test.svelte';

import RtlHarness from './RtlHarness.test.svelte';

const MIRRORED = 'matrix(-1, 0, 0, 1, 0, 0)';

beforeEach(async () => {
	await page.viewport(1000, 700);
	document.documentElement.dir = 'rtl';
});

afterEach(() => {
	toaster.clear();
	document.documentElement.removeAttribute('dir');
	vi.restoreAllMocks();
});

const find = (selector: string) => document.querySelector<HTMLElement>(selector)!;
const button = (name: string) => page.getByRole('button', { name, exact: true });
const transformOf = (selector: string) => getComputedStyle(find(selector)).transform;
const box = (element: Element) => element.getBoundingClientRect();

describe('right to left', () => {
	it('mirrors the arrows of a pagination bar', async () => {
		render(Pagination, { pageCount: 5 });

		await expect.element(button('Next page')).toBeVisible();
		expect(transformOf('[aria-label="Next page"] svg')).toBe(MIRRORED);
	});

	it('mirrors the icons of a sidebar', async () => {
		render(RtlHarness, { part: 'sidebar' });

		await expect.element(button('Toggle navigation')).toBeInTheDocument();
		expect(transformOf('svg[data-icon]')).toBe(MIRRORED);
		await expect.poll(() => transformOf('.chevron')).toBe('matrix(0, 1, -1, 0, 0, 0)');
	});

	it('casts the shadows of a layout and of a menu item towards the inline end', async () => {
		document.documentElement.dataset.theme = 'neo-brutalism';
		onTestFinished(() => document.documentElement.removeAttribute('data-theme'));
		render(RtlHarness, { part: 'sidebar' });
		render(MenuHarness, {});
		await button('Actions').click();
		const item = page.getByRole('menuitem', { name: 'Edit' });
		await item.hover();

		await expect.poll(() => getComputedStyle(find('.sidebar')).boxShadow).toContain('-4px 4px');
		await expect.poll(() => getComputedStyle(item.element()).boxShadow).toContain('-4px 0px');
	});

	it('puts toasts at the inline end and slides them in from there', async () => {
		vi.spyOn(window, 'matchMedia').mockImplementation(
			(query) => ({ matches: false, media: query }) as MediaQueryList
		);
		render(Toaster);

		toaster.push('Saved', { duration: 0 });

		await expect.element(page.getByText('Saved')).toBeVisible();
		await expect.poll(() => box(find('.toaster')).left).toBeLessThan(window.innerWidth / 4);
		await button('Dismiss').click();
	});

	it('mirrors the rail shadow and the focus shadows of a layout', async () => {
		document.documentElement.dataset.theme = 'neo-brutalism';
		onTestFinished(() => document.documentElement.removeAttribute('data-theme'));
		render(RtlHarness, { part: 'sidebar' });
		await expect.element(button('Toggle navigation')).toBeInTheDocument();

		for (const [shadowed, focused] of [
			['.rail', '.rail'],
			['.sidebar', '.sidebar .inner']
		]) {
			await expect.poll(() => getComputedStyle(find(shadowed)).boxShadow).toContain('-4px 4px');
			find(focused).tabIndex = -1;
			find(focused).focus({ focusVisible: true } as FocusOptions);
			await expect.poll(() => getComputedStyle(find(shadowed)).boxShadow).toContain('-6px 6px');
		}
	});

	it('mirrors the bar of a menu item and of an option while pressed', async () => {
		document.documentElement.dataset.theme = 'neo-brutalism';
		onTestFinished(() => document.documentElement.removeAttribute('data-theme'));
		const shadowOf = (element: Element) => getComputedStyle(element).boxShadow;

		render(MenuHarness, {});
		await button('Actions').click();
		const item = page.getByRole('menuitem', { name: 'Duplicate' });
		const itemElement = item.element();
		const itemPress = item.click({ delay: 1500 }).then(() => {});
		await expect.poll(() => shadowOf(itemElement)).toContain('-8px 0px');
		await itemPress;

		render(SelectMultipleHarness);
		await page.getByRole('combobox').click();
		const option = page.getByRole('option').first();
		await option.hover();
		await expect.poll(() => shadowOf(option.element())).toContain('-4px 0px');
		const optionPress = option.click({ delay: 1500 }).then(() => {});
		await expect.poll(() => shadowOf(option.element())).toContain('-8px 0px');
		await optionPress;
	});

	it('keeps the count of hidden chips in reading order', async () => {
		render(SelectMultipleHarness, { compact: true, value: ['a', 'b'] });
		await page.getByRole('combobox').click();
		const options = page.getByRole('option');
		for (const index of [0, 1]) {
			const option = options.nth(index);
			if (option.element().getAttribute('aria-selected') !== 'true') await option.click();
		}

		await expect.poll(() => find('.item[dir="ltr"]')?.textContent?.trim()).toBe('+1');
	});

	it('keeps the video speeds in reading order', async () => {
		render(VideoPlayerHarness);
		await button('Settings').click();
		await page.getByRole('button', { name: /Playback speed/ }).click();
		await expect.element(page.getByRole('slider', { name: 'Speed' })).toBeVisible();

		const texts = [...document.querySelectorAll('.mark bdi, .value bdi')];

		expect(texts.length).toBeGreaterThan(2);
		for (const text of texts) expect(getComputedStyle(text).direction).toBe('ltr');
	});

	it.each([
		['rtl', '-'],
		['ltr', '']
	])('slides a toast in from the inline end in %s', async (dir, sign) => {
		document.documentElement.dir = dir;
		vi.spyOn(window, 'matchMedia').mockImplementation(
			(query) => ({ matches: false, media: query }) as MediaQueryList
		);
		const animate = vi.spyOn(Element.prototype, 'animate');
		render(Toaster);

		toaster.push('Sliding', { duration: 0 });

		await expect
			.poll(() => JSON.stringify(animate.mock.calls.map(([keyframes]) => keyframes)))
			.toMatch(new RegExp(`translate\\(${sign}\\d`));
		await button('Dismiss').click();
	});

	it.each(['bottom-start', 'top-start', 'bottom-end', 'top-end'] as const)(
		'lines a %s menu up with that edge of its trigger',
		async (placement) => {
			document.body.style.paddingInline = '20rem';
			onTestFinished(() => document.body.removeAttribute('style'));
			render(MenuHarness, { placement });
			await button('Actions').click();
			await expect.element(page.getByRole('menu')).toBeVisible();

			const edge = placement.endsWith('start') ? 'right' : 'left';
			const panel = find('[role="menu"]');
			const trigger = find('[aria-haspopup="menu"]');

			await expect.poll(() => Math.abs(box(panel)[edge] - box(trigger)[edge])).toBeLessThan(8);
		}
	);

	it('lines a popover up with the start edge of its trigger', async () => {
		const trigger = createRawSnippet(() => ({
			render: () => '<button type="button" style="margin-inline: 20rem">Filters</button>'
		}));
		render(Popover, { trigger, label: 'Filters', placement: 'bottom-start', open: true });
		await expect.element(page.getByRole('dialog')).toBeVisible();

		await expect
			.poll(() => Math.abs(box(find('[role="dialog"]')).right - box(find('button')).right))
			.toBeLessThan(8);
	});

	it('opens a submenu towards the left after the direction changed', async () => {
		document.documentElement.dir = 'ltr';
		render(RtlHarness, { part: 'submenu' });
		const opener = page.getByRole('menuitem', { name: 'Export' });
		await button('File').click();
		await expect.element(opener).toBeVisible();

		document.documentElement.dir = 'rtl';
		await opener.hover();
		await expect.element(page.getByRole('menuitem', { name: 'PDF' })).toBeVisible();

		const panel = () => find('.panel.left-start');
		await expect.poll(() => box(panel()).right).toBeLessThanOrEqual(box(opener.element()).left + 1);
	});

	it('keeps numbers, sizes and counts in reading order', async () => {
		render(Slider, { label: 'Offset', min: -10, value: -5, showValue: true });
		render(InputNumber, { label: 'Price', value: -5 });
		render(InputFile, { label: 'Resume', files: [new File(['hello'], 'notes.txt')] });

		expect(getComputedStyle(find('.value')).direction).toBe('ltr');
		const field = getComputedStyle(find('[role="spinbutton"]'));
		expect(field.unicodeBidi).toBe('plaintext');
		expect(field.textAlign).toBe('right');
		expect(find('.size bdi').textContent).toBe('5 B');
	});

	it('runs the indeterminate progress towards the left', async () => {
		await cdp().send('Emulation.setEmulatedMedia', {
			features: [{ name: 'prefers-reduced-motion', value: 'no-preference' }]
		});
		render(Progress, {});

		expect(getComputedStyle(find('[role="progressbar"] > *')).animationName).toBe(
			'progress-slide-rtl'
		);
		await cdp().send('Emulation.setEmulatedMedia', {
			features: [{ name: 'prefers-reduced-motion', value: 'reduce' }]
		});
	});

	it('reads the video time forwards, centres the feedback and mirrors the arrows', async () => {
		render(VideoPlayerHarness);
		const video = find('video') as HTMLVideoElement;
		await expect.poll(() => video.duration).toBeGreaterThan(1);

		expect(getComputedStyle(find('.time')).direction).toBe('ltr');

		find('[role="group"]').focus();
		await userEvent.keyboard('{ArrowLeft}');
		await expect.poll(() => video.currentTime).toBeGreaterThan(0);

		await userEvent.keyboard('k');
		await userEvent.keyboard(' ');
		await expect.poll(() => document.querySelector('.feedback')).not.toBeNull();
		expect(getComputedStyle(find('.feedback')).translate).toBe('50% -50%');
	});
});
