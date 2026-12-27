import { demo } from '#lib/testing/story/demo';
import { expect, userEvent, within } from 'storybook/test';
import Sheet from '#lib/primitives/sheet/Sheet.svelte';
import preview from '../../../.storybook/preview';
import SheetUsage from '#lib/primitives/sheet/stories/SheetUsage.svelte';
import SheetUsageSource from '#lib/primitives/sheet/stories/SheetUsage.svelte?raw';
import SheetFull from '#lib/primitives/sheet/stories/SheetFull.svelte';
import SheetFullSource from '#lib/primitives/sheet/stories/SheetFull.svelte?raw';
import SheetShowcase from '#lib/primitives/sheet/stories/SheetShowcase.svelte';
import SheetShowcaseSource from '#lib/primitives/sheet/stories/SheetShowcase.svelte?raw';

const meta = preview.meta({
	title: 'Primitives/Sheet',
	component: Sheet
});

export const Showcase = meta.story({
	...demo(SheetShowcase, SheetShowcaseSource, { controls: { disable: true } })
});

export const Usage = meta.story({ ...demo(SheetUsage, SheetUsageSource) });

Usage.test('interaction', async ({ canvasElement }) => {
	const canvas = within(canvasElement);

	await expect(canvas.queryByRole('dialog', { name: 'Filters' })).toBeNull();
	await userEvent.click(canvas.getByRole('button', { name: 'Filters' }));
	await expect(await canvas.findByRole('dialog', { name: 'Filters' })).toBeVisible();
	await userEvent.click(canvas.getByRole('button', { name: 'Apply' }));
	await expect(canvas.queryByRole('button', { name: 'Close Filters' })).toBeNull();
});

export const Full = meta.story({ ...demo(SheetFull, SheetFullSource) });

Full.test('interaction', async ({ canvasElement }) => {
	const canvas = within(canvasElement);

	await userEvent.click(canvas.getByRole('button', { name: 'Open settings' }));
	const dialog = await canvas.findByRole('dialog', { name: 'Settings' });
	await expect(dialog).toBeVisible();
	await expect(dialog.getBoundingClientRect().height).toBe(
		dialog.parentElement!.getBoundingClientRect().height
	);
	await expect(dialog.scrollHeight).toBeGreaterThan(dialog.clientHeight);
	await userEvent.click(canvas.getByRole('switch', { name: 'Email notifications' }));
	await expect(canvas.getByRole('switch', { name: 'Email notifications' })).not.toBeChecked();
	await userEvent.click(canvas.getByRole('button', { name: 'Done' }));
	await expect(canvas.queryByRole('button', { name: 'Close Settings' })).toBeNull();
});
