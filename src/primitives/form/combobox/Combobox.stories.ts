import { demo } from '#lib/testing/story/demo';
import { expect, userEvent, within } from 'storybook/test';
import ComboboxRoot from '#lib/primitives/form/combobox/ComboboxRoot.svelte';
import preview from '../../../../.storybook/preview';
import ComboboxDefault from '#lib/primitives/form/combobox/stories/ComboboxDefault.svelte';
import ComboboxDefaultSource from '#lib/primitives/form/combobox/stories/ComboboxDefault.svelte?raw';
import ComboboxGrouped from '#lib/primitives/form/combobox/stories/ComboboxGrouped.svelte';
import ComboboxGroupedSource from '#lib/primitives/form/combobox/stories/ComboboxGrouped.svelte?raw';
import ComboboxRequired from '#lib/primitives/form/combobox/stories/ComboboxRequired.svelte';
import ComboboxRequiredSource from '#lib/primitives/form/combobox/stories/ComboboxRequired.svelte?raw';
import ComboboxDisabled from '#lib/primitives/form/combobox/stories/ComboboxDisabled.svelte';
import ComboboxDisabledSource from '#lib/primitives/form/combobox/stories/ComboboxDisabled.svelte?raw';
import ComboboxInvalid from '#lib/primitives/form/combobox/stories/ComboboxInvalid.svelte';
import ComboboxInvalidSource from '#lib/primitives/form/combobox/stories/ComboboxInvalid.svelte?raw';
import ComboboxMultiple from '#lib/primitives/form/combobox/stories/ComboboxMultiple.svelte';
import ComboboxMultipleSource from '#lib/primitives/form/combobox/stories/ComboboxMultiple.svelte?raw';
import ComboboxMultipleCompact from '#lib/primitives/form/combobox/stories/ComboboxMultipleCompact.svelte';
import ComboboxMultipleCompactSource from '#lib/primitives/form/combobox/stories/ComboboxMultipleCompact.svelte?raw';

const meta = preview.meta({
	title: 'Primitives/Form/Combobox',
	component: ComboboxRoot,
	args: { label: 'Country' }
});

export const Default = meta.story({ ...demo(ComboboxDefault, ComboboxDefaultSource) });

Default.test('interaction', async ({ canvasElement }) => {
	const canvas = within(canvasElement);
	const input = canvas.getByRole('combobox', { name: 'Country' });

	await userEvent.click(input);
	await userEvent.keyboard('bel{Enter}');
	await expect(input).toHaveValue('Belgium');
});

export const Grouped = meta.story({
	...demo(ComboboxGrouped, ComboboxGroupedSource),
	args: { label: 'Produce', value: 'apple' }
});

Grouped.test('interaction', async ({ canvasElement }) => {
	const canvas = within(canvasElement);
	const input = canvas.getByRole('combobox', { name: 'Produce' });

	await expect(input).toHaveValue('Apple');
	await userEvent.click(input);
	await userEvent.click(canvas.getByRole('option', { name: 'Carrot' }));
	await expect(input).toHaveValue('Carrot');
});

export const Required = meta.story({
	...demo(ComboboxRequired, ComboboxRequiredSource),
	args: { required: true }
});

export const Disabled = meta.story({
	...demo(ComboboxDisabled, ComboboxDisabledSource),
	args: { disabled: true, value: 'fr' }
});

export const Invalid = meta.story({
	...demo(ComboboxInvalid, ComboboxInvalidSource),
	args: { required: true }
});

Invalid.test('interaction', async ({ canvasElement }) => {
	await expect(within(canvasElement).getByRole('combobox')).toBeInvalid();
});

export const Multiple = meta.story({ ...demo(ComboboxMultiple, ComboboxMultipleSource) });

Multiple.test('interaction', async ({ canvasElement }) => {
	const canvas = within(canvasElement);
	const input = canvas.getByRole('combobox', { name: 'Country' });

	await userEvent.click(input);
	await userEvent.click(canvas.getByRole('option', { name: 'France' }));
	await userEvent.click(canvas.getByRole('option', { name: 'Belgium' }));

	await userEvent.click(canvas.getByRole('option', { name: 'France' }));
	await expect(canvas.getByRole('list', { name: 'Selected' })).toHaveTextContent('Belgium');
	await expect(canvas.getByRole('list', { name: 'Selected' })).not.toHaveTextContent('France');
});

export const MultipleCompact = meta.story({
	name: 'Multiple compact',
	...demo(ComboboxMultipleCompact, ComboboxMultipleCompactSource)
});

MultipleCompact.test('interaction', async ({ canvasElement }) => {
	const canvas = within(canvasElement);
	const input = canvas.getByRole('combobox', { name: 'Country' });

	await userEvent.click(input);
	await userEvent.click(canvas.getByRole('option', { name: 'France' }));
	await userEvent.click(canvas.getByRole('option', { name: 'Belgium' }));

	await expect(canvas.getByText('+1')).toBeVisible();
	await userEvent.click(canvas.getByRole('option', { name: 'Italy' }));
	await expect(canvas.getByText('+2')).toBeVisible();
});
