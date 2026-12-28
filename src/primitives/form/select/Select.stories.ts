import { demo } from '#lib/testing/story/demo';
import { expect, userEvent, within } from 'storybook/test';
import { Select } from '#lib/primitives/form/select';
import preview from '../../../../.storybook/preview';
import SelectUsage from '#lib/primitives/form/select/stories/SelectUsage.svelte';
import SelectUsageSource from '#lib/primitives/form/select/stories/SelectUsage.svelte?raw';
import SelectItems from '#lib/primitives/form/select/stories/SelectItems.svelte';
import SelectItemsSource from '#lib/primitives/form/select/stories/SelectItems.svelte?raw';
import SelectGroupedItems from '#lib/primitives/form/select/stories/SelectGroupedItems.svelte';
import SelectGroupedItemsSource from '#lib/primitives/form/select/stories/SelectGroupedItems.svelte?raw';
import SelectGrouped from '#lib/primitives/form/select/stories/SelectGrouped.svelte';
import SelectGroupedSource from '#lib/primitives/form/select/stories/SelectGrouped.svelte?raw';
import SelectNativeGrouped from '#lib/primitives/form/select/stories/SelectNativeGrouped.svelte';
import SelectNativeGroupedSource from '#lib/primitives/form/select/stories/SelectNativeGrouped.svelte?raw';
import SelectMultiple from '#lib/primitives/form/select/stories/SelectMultiple.svelte';
import SelectMultipleSource from '#lib/primitives/form/select/stories/SelectMultiple.svelte?raw';
import SelectMultipleCompact from '#lib/primitives/form/select/stories/SelectMultipleCompact.svelte';
import SelectMultipleCompactSource from '#lib/primitives/form/select/stories/SelectMultipleCompact.svelte?raw';
import SelectShowcase from '#lib/primitives/form/select/stories/SelectShowcase.svelte';
import SelectShowcaseSource from '#lib/primitives/form/select/stories/SelectShowcase.svelte?raw';
import SelectStates from '#lib/primitives/form/select/stories/SelectStates.svelte';
import SelectStatesSource from '#lib/primitives/form/select/stories/SelectStates.svelte?raw';

const meta = preview.meta({
	title: 'Primitives/Form/Select',
	subcomponents: {
		'Select.Trigger': Select.Trigger,
		'Select.Content': Select.Content,
		'Select.Group': Select.Group,
		'Select.Item': Select.Item
	},
	component: Select.Root,
	args: {
		label: 'Status'
	}
});

export const Showcase = meta.story({
	...demo(SelectShowcase, SelectShowcaseSource, { controls: { disable: true } })
});

export const Usage = meta.story({
	...demo(SelectUsage, SelectUsageSource),
	args: { options: undefined }
});

Usage.test('interaction', async ({ canvasElement }) => {
	const canvas = within(canvasElement);
	const trigger = canvas.getByRole('combobox', { name: 'Status' });

	await userEvent.click(trigger);
	await expect(trigger).toHaveAttribute('aria-expanded', 'true');

	await userEvent.click(canvas.getByRole('option', { name: /All/ }));
	await expect(trigger).toHaveTextContent('All');
	await expect(trigger).toHaveAttribute('aria-expanded', 'false');
});

export const Grouped = meta.story({
	...demo(SelectGrouped, SelectGroupedSource),
	args: { options: undefined }
});

Grouped.test('interaction', async ({ canvasElement }) => {
	const canvas = within(canvasElement);
	const trigger = canvas.getByRole('combobox', { name: 'Produce' });

	await userEvent.click(trigger);
	await userEvent.click(canvas.getByRole('option', { name: 'Carrot' }));
	await expect(trigger).toHaveTextContent('Carrot');
});

export const Multiple = meta.story({
	...demo(SelectMultiple, SelectMultipleSource),
	args: { options: undefined }
});

Multiple.test('interaction', async ({ canvasElement }) => {
	const canvas = within(canvasElement);
	const trigger = canvas.getByRole('combobox', { name: 'Status' });

	await userEvent.click(trigger);
	await userEvent.click(canvas.getByRole('option', { name: 'To do' }));
	await userEvent.click(canvas.getByRole('option', { name: 'Done' }));

	await expect(trigger).toHaveTextContent('To do');
	await expect(trigger).toHaveAttribute('aria-expanded', 'true');
});

export const MultipleCompact = meta.story({
	name: 'Multiple compact',
	...demo(SelectMultipleCompact, SelectMultipleCompactSource),
	args: { options: undefined }
});

MultipleCompact.test('interaction', async ({ canvasElement }) => {
	const canvas = within(canvasElement);
	const trigger = canvas.getByRole('combobox', { name: 'Status' });

	await userEvent.click(trigger);
	await userEvent.click(canvas.getByRole('option', { name: 'To do' }));
	await userEvent.click(canvas.getByRole('option', { name: 'Done' }));

	await expect(trigger).toHaveTextContent('+1');
	await expect(trigger).toHaveAttribute('aria-expanded', 'true');
});

export const Items = meta.story({
	...demo(SelectItems, SelectItemsSource),
	args: { options: undefined }
});

Items.test('interaction', async ({ canvasElement }) => {
	const canvas = within(canvasElement);
	const field = canvas.getByRole('combobox', { name: 'Place' });

	await userEvent.click(field);
	await userEvent.click(canvas.getByRole('option', { name: /Place 3 / }));
	await expect(field).toHaveTextContent('Place 3');
});

export const GroupedItems = meta.story({
	name: 'Grouped items',
	...demo(SelectGroupedItems, SelectGroupedItemsSource),
	args: { options: undefined }
});

GroupedItems.test('interaction', async ({ canvasElement }) => {
	const canvas = within(canvasElement);
	const field = canvas.getByRole('combobox', { name: 'Produce' });

	await userEvent.click(field);
	await userEvent.click(canvas.getByRole('option', { name: 'Carrot' }));
	await expect(field).toHaveTextContent('Carrot');
});

export const Native = meta.story({
	args: {
		id: 'column',
		options: [
			{ value: 'todo', label: 'To do' },
			{ value: 'doing', label: 'Doing' },
			{ value: 'done', label: 'Done' }
		]
	}
});

Native.test('interaction', async ({ canvasElement }) => {
	const select = within(canvasElement).getByLabelText('Status');
	await userEvent.selectOptions(select, 'doing');
	await expect(select).toHaveValue('doing');
});

export const NativeGrouped = meta.story({
	name: 'Native grouped',
	...demo(SelectNativeGrouped, SelectNativeGroupedSource),
	args: {
		label: 'Produce',
		options: [
			{
				label: 'Vegetables',
				options: [
					{ value: 'carrot', label: 'Carrot' },
					{ value: 'leek', label: 'Leek' }
				]
			},
			{ label: 'Fruits', options: [{ value: 'apple', label: 'Apple' }] }
		]
	}
});

export const States = meta.story({ ...demo(SelectStates, SelectStatesSource) });

States.test('interaction', async ({ canvasElement }) => {
	const canvas = within(canvasElement);
	await expect(canvas.getByRole('combobox', { name: /Invalid/ })).toBeInvalid();
	await expect(canvas.getByRole('combobox', { name: /Disabled/ })).toBeDisabled();
});
