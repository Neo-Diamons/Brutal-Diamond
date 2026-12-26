import { demo } from '#lib/testing/story/demo';
import { expect, userEvent, within } from 'storybook/test';
import Sheet from '#lib/primitives/sheet/Sheet.svelte';
import preview from '../../../.storybook/preview';
import SheetDefault from '#lib/primitives/sheet/stories/SheetDefault.svelte';
import SheetDefaultSource from '#lib/primitives/sheet/stories/SheetDefault.svelte?raw';
import SheetFull from '#lib/primitives/sheet/stories/SheetFull.svelte';
import SheetFullSource from '#lib/primitives/sheet/stories/SheetFull.svelte?raw';

const meta = preview.meta({
	title: 'Primitives/Sheet',
	component: Sheet,
	parameters: { layout: 'fullscreen' }
});

export const Default = meta.story({ ...demo(SheetDefault, SheetDefaultSource) });

Default.test('interaction', async ({ canvasElement }) => {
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
