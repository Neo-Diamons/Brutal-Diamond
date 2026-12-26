import { page } from 'vitest/browser';
import { afterEach, describe, expect, vi } from 'vitest';
import { render } from 'vitest-browser-svelte';
import { createRawSnippet } from 'svelte';

import '#lib/styles/index.css';
import { shadowOffset, traitTests } from '#lib/testing/themes';
import Input from '#lib/primitives/form/input/Input.svelte';
import InputNumber from '#lib/primitives/form/input-number/InputNumber.svelte';
import SelectMultipleHarness from '#lib/primitives/form/select/tests/harness/SelectMultiple.test.svelte';
import MenuHarness from '#lib/primitives/menu/tests/harness/Menu.test.svelte';
import SkeletonHarness from '#lib/primitives/skeleton/tests/harness/Skeleton.test.svelte';
import RtlHarness from '#lib/tests/harness/Rtl.test.svelte';

const find = (selector: string) => document.querySelector<HTMLElement>(selector)!;
const button = (name: string) => page.getByRole('button', { name, exact: true });
const content = () => page.getByTestId('content');

async function rightToLeft(): Promise<void> {
	await page.viewport(1000, 700);
	document.documentElement.dir = 'rtl';
}

afterEach(() => {
	document.documentElement.removeAttribute('dir');
	vi.restoreAllMocks();
});

describe('a theme with an offset shadow', () => {
	const itTrait = traitTests(() => shadowOffset() > 0);

	for (const action of ['hover', 'focus'] as const) {
		itTrait(`moves the field icon on ${action}`, async () => {
			const icon = createRawSnippet(() => ({
				render: () => '<svg data-testid="glyph" viewBox="0 0 24 24"></svg>'
			}));
			render(Input, { label: 'Search', icon });
			const input = page.getByRole('textbox', { name: 'Search' });
			const glyph = page.getByTestId('glyph').element();
			const inputBefore = input.element().getBoundingClientRect();
			const glyphBefore = glyph.getBoundingClientRect();

			if (action === 'hover') await input.hover();
			else await input.click();

			const shift = (element: Element, before: DOMRect) =>
				Math.round(element.getBoundingClientRect().left - before.left);

			await expect.poll(() => shift(input.element(), inputBefore)).not.toBe(0);
			await expect.poll(() => shift(glyph, glyphBefore)).toBe(shift(input.element(), inputBefore));
		});
	}

	itTrait('keeps a number field raised while the pointer is over a button', async () => {
		render(InputNumber, { label: 'Qty' });
		const input = page.getByRole('spinbutton', { name: 'Qty' });
		const control = input.element().closest('.surface') as HTMLElement;
		const before = control.getBoundingClientRect().left;

		await input.hover();
		await expect.poll(() => Math.round(control.getBoundingClientRect().left - before)).not.toBe(0);
		await expect.poll(() => control.getAnimations().length).toBe(0);
		const raised = control.getBoundingClientRect().left;

		await page.getByRole('button', { name: 'Increase' }).hover();
		await expect.poll(() => control.getAnimations().length).toBe(0);

		expect(control.getBoundingClientRect().left).toBe(raised);
	});

	itTrait("keeps a loading element's own shadow of an element that has one", async () => {
		const screen = await render(SkeletonHarness, { loading: false });
		const own = getComputedStyle(content().element()).boxShadow;

		await screen.rerender({ loading: true });

		expect(own).not.toBe('none');
		expect(getComputedStyle(content().element()).boxShadow).toBe(own);
	});

	itTrait('gives a loading element a shadow to an element that has none', async () => {
		render(SkeletonHarness, { loading: true });

		expect(getComputedStyle(page.getByTestId('text').element()).boxShadow).not.toBe('none');
	});

	itTrait('casts layout and menu shadows towards the inline end', async () => {
		await rightToLeft();
		const offset = shadowOffset();
		render(RtlHarness, { part: 'sidebar' });
		render(MenuHarness, {});
		await button('Actions').click();
		const item = page.getByRole('menuitem', { name: 'Edit' });
		await item.hover();

		await expect
			.poll(() => getComputedStyle(find('.sidebar')).boxShadow)
			.toContain(`-${offset}px ${offset}px`);
		await expect
			.poll(() => getComputedStyle(item.element()).boxShadow)
			.toContain(`-${offset}px 0px`);
	});

	itTrait('mirrors the rail shadow and focus shadows of a layout', async () => {
		await rightToLeft();
		const offset = shadowOffset();
		render(RtlHarness, { part: 'sidebar' });
		await expect.element(button('Toggle navigation')).toBeInTheDocument();

		for (const [shadowed, focused] of [
			['.rail', '.rail'],
			['.sidebar', '.sidebar .inner']
		]) {
			await expect
				.poll(() => getComputedStyle(find(shadowed)).boxShadow)
				.toContain(`-${offset}px ${offset}px`);
			find(focused).tabIndex = -1;
			find(focused).focus({ focusVisible: true } as FocusOptions);
			await expect
				.poll(() => getComputedStyle(find(shadowed)).boxShadow)
				.toContain(`-${offset * 1.5}px ${offset * 1.5}px`);
		}
	});

	itTrait('mirrors the pressed bar of a menu item and of an option', async () => {
		await rightToLeft();
		const offset = shadowOffset();
		const shadowOf = (element: Element) => getComputedStyle(element).boxShadow;

		render(MenuHarness, {});
		await button('Actions').click();
		const item = page.getByRole('menuitem', { name: 'Duplicate' });
		const itemElement = item.element();
		const itemPress = item.click({ delay: 1500 }).then(() => {});
		await expect.poll(() => shadowOf(itemElement)).toContain(`-${offset * 2}px 0px`);
		await itemPress;

		render(SelectMultipleHarness);
		await page.getByRole('combobox').click();
		const option = page.getByRole('option').first();
		await option.hover();
		await expect.poll(() => shadowOf(option.element())).toContain(`-${offset}px 0px`);
		const optionPress = option.click({ delay: 1500 }).then(() => {});
		await expect.poll(() => shadowOf(option.element())).toContain(`-${offset * 2}px 0px`);
		await optionPress;
	});
});
