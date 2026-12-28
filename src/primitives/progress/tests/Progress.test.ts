import { cdp, page } from 'vitest/browser';
import { afterEach, describe, expect, it } from 'vitest';
import { render } from 'vitest-browser-svelte';

import '#lib/styles/index.css';
import '#lib/styles/theming/modes/dark.css';
import { Input } from '#lib/primitives/form';
import Progress from '#lib/primitives/progress/Progress.svelte';

const bar = () => page.getByRole('progressbar');

afterEach(async () => {
	await cdp().send('Emulation.setEmulatedMedia', { features: [] });
});

describe('Progress', () => {
	it('exposes its value to assistive technology', async () => {
		render(Progress, { value: 30, label: 'Upload' });

		await expect.element(bar()).toHaveAccessibleName('Upload');
		await expect.element(bar()).toHaveAttribute('aria-valuenow', '30');
		await expect.element(bar()).toHaveAttribute('aria-valuemin', '0');
		await expect.element(bar()).toHaveAttribute('aria-valuemax', '100');
	});

	it('follows a custom maximum', async () => {
		render(Progress, { value: 5, max: 20 });

		await expect.element(bar()).toHaveAttribute('aria-valuemax', '20');
		expect(getComputedStyle(bar().element()).getPropertyValue('--bd-ratio')).toBe('0.25');
	});

	it('fills the bar in proportion to its value', async () => {
		render(Progress, { value: 50 });
		const element = bar().element();
		const fill = element.firstElementChild!;

		await expect
			.poll(() => fill.getBoundingClientRect().width)
			.toBeCloseTo(element.clientWidth / 2, 0);
	});

	it('is indeterminate for a value that is not a number', async () => {
		const screen = await render(Progress, { value: NaN, label: 'Upload', showValue: true });

		await expect.element(bar()).not.toHaveAttribute('aria-valuenow');
		await expect.element(bar()).toHaveClass('indeterminate');
		await expect.element(page.getByText('%')).not.toBeInTheDocument();

		await screen.rerender({ value: 40 });
		await expect.element(bar()).toHaveAttribute('aria-valuenow', '40');
	});

	it('keeps a value out of range inside the bar', async () => {
		const screen = await render(Progress, { value: 250 });
		await expect.element(bar()).toHaveAttribute('aria-valuenow', '100');

		await screen.rerender({ value: -10 });
		await expect.element(bar()).toHaveAttribute('aria-valuenow', '0');
	});

	it('shows the percentage without a label', async () => {
		render(Progress, { value: 30, showValue: true, 'aria-label': 'Upload' });

		await expect.element(page.getByText('30%')).toBeVisible();
	});

	it('shows a label without a percentage while indeterminate', async () => {
		render(Progress, { label: 'Syncing', showValue: true });

		await expect.element(page.getByText('Syncing')).toBeVisible();
		await expect.element(page.getByText('%')).not.toBeInTheDocument();
	});

	it('shows the percentage only when asked', async () => {
		const screen = await render(Progress, { value: 42, label: 'Upload' });
		await expect.element(page.getByText('42%')).not.toBeInTheDocument();

		await screen.rerender({ showValue: true });
		await expect.element(page.getByText('42%')).toBeVisible();
	});

	it('is indeterminate without a value', async () => {
		render(Progress, { label: 'Syncing', showValue: true });

		await expect.element(bar()).not.toHaveAttribute('aria-valuenow');
		await expect.element(page.getByText('%')).not.toBeInTheDocument();
	});

	it('shows the percentage without a label', async () => {
		render(Progress, { value: 20, showValue: true, 'aria-label': 'Upload' });

		await expect.element(page.getByText('20%')).toBeVisible();
	});

	it('falls back to 100 when max is not positive', async () => {
		render(Progress, { value: 25, max: 0, label: 'Upload' });

		await expect.element(bar()).toHaveAttribute('aria-valuemax', '100');
	});

	it('merges a custom class and native attributes', async () => {
		render(Progress, { value: 1, class: 'extra', id: 'task' });

		await expect.element(bar()).toHaveClass('extra');
		await expect.element(bar()).toHaveAttribute('id', 'task');
	});

	it('lets a consumer restyle it through its tokens', async () => {
		render(Progress, { value: 10, style: '--progress-fill-bg: rgb(255, 0, 0)' });

		expect(getComputedStyle(bar().element().firstElementChild!).backgroundColor).toBe(
			'rgb(255, 0, 0)'
		);
	});
});

describe('Progress motion', () => {
	const setMotion = (value: 'reduce' | 'no-preference') =>
		cdp().send('Emulation.setEmulatedMedia', {
			features: [{ name: 'prefers-reduced-motion', value }]
		});

	it('slides when indeterminate', async () => {
		await setMotion('no-preference');
		render(Progress, {});

		expect(getComputedStyle(bar().element().firstElementChild!).animationName).toBe(
			'progress-slide'
		);
	});

	it('stays still when the user prefers reduced motion', async () => {
		await setMotion('reduce');
		render(Progress, {});

		expect(getComputedStyle(bar().element().firstElementChild!).animationName).toBe('none');
	});
});

describe('Progress layout', () => {
	it('keeps the same height whether or not the value is shown', async () => {
		const screen = await render(Progress, { value: 42, label: 'Upload' });
		const before = bar().element().parentElement!.getBoundingClientRect().height;

		await screen.rerender({ showValue: true });
		const after = bar().element().parentElement!.getBoundingClientRect().height;

		expect(after).toBe(before);
	});
});

describe('Progress spacing', () => {
	it('puts the same space between label and control as Input', async () => {
		const input = await render(Input, { label: 'Name' });
		const inputGap =
			page.getByRole('textbox').element().getBoundingClientRect().top -
			input.container.querySelector('label')!.getBoundingClientRect().bottom;
		input.unmount();

		const progress = await render(Progress, { label: 'Upload', value: 10, showValue: true });
		const progressGap =
			bar().element().getBoundingClientRect().top -
			progress.container.querySelector('.label')!.getBoundingClientRect().bottom;

		expect(progressGap).toBe(inputGap);
	});
});
