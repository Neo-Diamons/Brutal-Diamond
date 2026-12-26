import { page, userEvent } from 'vitest/browser';
import { afterEach, describe, expect, it } from 'vitest';
import { render } from 'vitest-browser-svelte';

import '#lib/styles/index.css';
import { THEMES, setTheme } from '#lib/styles/theming/theme';
import { contrast, token } from '#lib/testing/contrast';
import '#lib/testing/themes';
import Harness from '#lib/primitives/card/tests/harness/CardOverlay.test.svelte';

/** The opaque colour seen when `layers` are painted in order. */
const flatten = (layers: string[]): string => {
	const context = document.createElement('canvas').getContext('2d')!;
	for (const colour of layers) {
		context.fillStyle = colour;
		context.fillRect(0, 0, 1, 1);
	}
	const [red, green, blue] = context.getImageData(0, 0, 1, 1).data;
	return `rgb(${red}, ${green}, ${blue})`;
};

/** Contrast of the text of `element` with what is behind it, over `image`. */
const readability = (element: Element, image: string): number => {
	const layers: string[] = [];
	for (let node: Element | null = element; node; node = node.parentElement) {
		layers.unshift(getComputedStyle(node).backgroundColor);
		if (node.matches('.card-content, [popover]')) break;
	}
	return contrast(getComputedStyle(element).color, flatten([image, ...layers]));
};

const failures = (elements: Record<string, Element>): string[] =>
	Object.entries(elements).flatMap(([name, element]) =>
		['#000000', '#ffffff']
			.map((image) => ({ image, ratio: readability(element, image) }))
			.filter(({ ratio }) => ratio < 4.5)
			.map(({ image, ratio }) => `${name} over ${image}: ${ratio.toFixed(2)}`)
	);

describe('content over card media', () => {
	afterEach(() => {
		delete document.documentElement.dataset.theme;
		delete document.documentElement.dataset.mode;
	});

	const cases = THEMES.flatMap((theme) => ['light', 'dark'].map((mode) => ({ theme, mode })));

	it.for(cases)('is readable in the $theme theme, $mode mode', async ({ theme, mode }) => {
		await setTheme(theme);
		document.documentElement.dataset.mode = mode;
		render(Harness);
		const byText = (text: string) => page.getByText(text, { exact: true }).first().element();

		const found = failures({
			'primary link': byText('Primary link'),
			'secondary link': byText('Secondary link'),
			'ghost button': page.getByRole('button', { name: 'Ghost button' }).element(),
			'link button': page.getByRole('button', { name: 'Link button' }).element(),
			label: byText('Name'),
			input: page.getByRole('textbox', { name: 'Name' }).element(),
			select: page.getByRole('combobox', { name: 'Country' }).element(),
			'checkbox label': byText('Agree'),
			trigger: page.getByRole('button', { name: 'Actions' }).element()
		});

		await userEvent.hover(page.getByRole('button', { name: 'Ghost button' }));
		await expect
			.poll(() =>
				failures({
					'hovered ghost button': page.getByRole('button', { name: 'Ghost button' }).element()
				})
			)
			.toEqual([]);

		await userEvent.click(page.getByRole('button', { name: 'Actions' }));
		const item = page.getByRole('menuitem', { name: 'Edit' });
		await expect.element(item).toBeVisible();
		found.push(...failures({ 'menu item': item.element() }));
		await userEvent.keyboard('{Escape}');

		await userEvent.click(page.getByRole('combobox', { name: 'Custom' }));
		await expect.element(page.getByText('Option')).toBeVisible();
		found.push(...failures({ option: byText('Option') }));

		await userEvent.keyboard('{Escape}');

		await userEvent.click(page.getByRole('button', { name: 'More' }));
		await expect.element(page.getByText('Popup text')).toBeVisible();
		found.push(...failures({ 'popup text': byText('Popup text') }));
		expect(getComputedStyle(byText('Popup link')).color).toBe(token('--link-primary-fg'));

		expect(found).toEqual([]);
	});
});
