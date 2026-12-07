import '../../../styles/theming/font';
import '../../../styles/index.css';
import { page } from 'vitest/browser';
import { describe, expect, it } from 'vitest';
import { render } from 'vitest-browser-svelte';

import Harness from './SelectLongHarness.test.svelte';

const widthOf = (selector: string) =>
	document.querySelector<HTMLElement>(selector)!.getBoundingClientRect().width;
const maxWidth = () => {
	const token = getComputedStyle(document.documentElement).getPropertyValue('--select-max-width');
	expect(token.trim()).not.toBe('');
	const probe = document.createElement('div');
	probe.style.width = token;
	document.body.append(probe);
	const px = probe.getBoundingClientRect().width;
	probe.remove();
	return px;
};

describe('Select in a container without a width of its own', () => {
	it.each([
		['custom', '[role="combobox"]'],
		['native', 'select'],
		['combobox', '[role="combobox"]']
	] as const)('stops growing at --select-max-width for a long %s option', async (kind, field) => {
		render(Harness, { kind });
		await expect.poll(() => widthOf(field)).toBeGreaterThan(0);

		expect(widthOf(field)).toBeLessThanOrEqual(maxWidth());
		expect(widthOf(field)).toBeGreaterThan(100);
	});

	it('follows the token when a consumer overrides it', async () => {
		document.documentElement.style.setProperty('--select-max-width', '200px');
		try {
			render(Harness, { kind: 'custom' });
			await expect.poll(() => widthOf('[role="combobox"]')).toBe(200);
		} finally {
			document.documentElement.style.removeProperty('--select-max-width');
		}
	});

	it('keeps the open list as wide as the field', async () => {
		render(Harness, { kind: 'custom' });
		(page.getByRole('combobox').element() as HTMLElement).click();

		await expect.poll(() => widthOf('.panel')).toBeGreaterThan(0);

		expect(widthOf('.panel')).toBeLessThanOrEqual(maxWidth());
		expect(document.querySelector('.panel')!.scrollWidth).toBeLessThanOrEqual(
			document.querySelector('.panel')!.clientWidth
		);
	});

	it('cuts a long chosen label with an ellipsis instead of overflowing', async () => {
		render(Harness, { kind: 'custom' });
		const text = document.querySelector<HTMLElement>('[role="combobox"] .text')!;

		expect(getComputedStyle(text).textOverflow).toBe('ellipsis');
		expect(text.scrollWidth).toBeGreaterThan(text.clientWidth);
	});
});
