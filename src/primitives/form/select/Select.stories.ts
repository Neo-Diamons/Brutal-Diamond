import { demo } from '#lib/testing/story/demo';
import { expect, userEvent, within } from 'storybook/test';
import SelectRoot from '#lib/primitives/form/select/SelectRoot.svelte';
import preview from '../../../../.storybook/preview';
import SelectDefault from '#lib/primitives/form/select/stories/SelectDefault.svelte';
import SelectDefaultSource from '#lib/primitives/form/select/stories/SelectDefault.svelte?raw';
import SelectGrouped from '#lib/primitives/form/select/stories/SelectGrouped.svelte';
import SelectGroupedSource from '#lib/primitives/form/select/stories/SelectGrouped.svelte?raw';
import SelectRequired from '#lib/primitives/form/select/stories/SelectRequired.svelte';
import SelectRequiredSource from '#lib/primitives/form/select/stories/SelectRequired.svelte?raw';
import SelectDisabled from '#lib/primitives/form/select/stories/SelectDisabled.svelte';
import SelectDisabledSource from '#lib/primitives/form/select/stories/SelectDisabled.svelte?raw';
import SelectInvalid from '#lib/primitives/form/select/stories/SelectInvalid.svelte';
import SelectInvalidSource from '#lib/primitives/form/select/stories/SelectInvalid.svelte?raw';
import SelectNativeGrouped from '#lib/primitives/form/select/stories/SelectNativeGrouped.svelte';
import SelectNativeGroupedSource from '#lib/primitives/form/select/stories/SelectNativeGrouped.svelte?raw';
import SelectMultiple from '#lib/primitives/form/select/stories/SelectMultiple.svelte';
import SelectMultipleSource from '#lib/primitives/form/select/stories/SelectMultiple.svelte?raw';
import SelectMultipleCompact from '#lib/primitives/form/select/stories/SelectMultipleCompact.svelte';
import SelectMultipleCompactSource from '#lib/primitives/form/select/stories/SelectMultipleCompact.svelte?raw';

const meta = preview.meta({
	title: 'Primitives/Form/Select',
	component: SelectRoot,
	args: {
		label: 'Status'
	}
});

export const Default = meta.story({
	...demo(SelectDefault, SelectDefaultSource),
	args: { options: undefined }
});

Default.test('interaction', async ({ canvasElement }) => {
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

export const Required = meta.story({
	...demo(SelectRequired, SelectRequiredSource),
	args: { options: undefined }
});

export const Disabled = meta.story({
	...demo(SelectDisabled, SelectDisabledSource),
	args: { options: undefined }
});

export const Invalid = meta.story({
	...demo(SelectInvalid, SelectInvalidSource),
	args: { options: undefined }
});

Invalid.test('interaction', async ({ canvasElement }) => {
	await expect(within(canvasElement).getByRole('combobox', { name: /Status/ })).toBeInvalid();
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
