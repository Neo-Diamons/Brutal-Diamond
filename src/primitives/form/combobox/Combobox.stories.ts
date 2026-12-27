import { demo } from '#lib/testing/story/demo';
import { expect, userEvent, within } from 'storybook/test';
import { Combobox } from '#lib/primitives/form/combobox';
import preview from '../../../../.storybook/preview';
import ComboboxGrouped from '#lib/primitives/form/combobox/stories/ComboboxGrouped.svelte';
import ComboboxGroupedSource from '#lib/primitives/form/combobox/stories/ComboboxGrouped.svelte?raw';
import ComboboxMultiple from '#lib/primitives/form/combobox/stories/ComboboxMultiple.svelte';
import ComboboxMultipleSource from '#lib/primitives/form/combobox/stories/ComboboxMultiple.svelte?raw';
import ComboboxMultipleCompact from '#lib/primitives/form/combobox/stories/ComboboxMultipleCompact.svelte';
import ComboboxMultipleCompactSource from '#lib/primitives/form/combobox/stories/ComboboxMultipleCompact.svelte?raw';
import ComboboxShowcase from '#lib/primitives/form/combobox/stories/ComboboxShowcase.svelte';
import ComboboxShowcaseSource from '#lib/primitives/form/combobox/stories/ComboboxShowcase.svelte?raw';
import ComboboxStates from '#lib/primitives/form/combobox/stories/ComboboxStates.svelte';
import ComboboxStatesSource from '#lib/primitives/form/combobox/stories/ComboboxStates.svelte?raw';
import ComboboxUsage from '#lib/primitives/form/combobox/stories/ComboboxUsage.svelte';
import ComboboxUsageSource from '#lib/primitives/form/combobox/stories/ComboboxUsage.svelte?raw';

const meta = preview.meta({
	title: 'Primitives/Form/Combobox',
	subcomponents: {
		'Combobox.Input': Combobox.Input,
		'Combobox.Content': Combobox.Content,
		'Combobox.Group': Combobox.Group,
		'Combobox.Item': Combobox.Item
	},
	component: Combobox.Root,
	args: { label: 'Country' }
});

export const Showcase = meta.story({
	...demo(ComboboxShowcase, ComboboxShowcaseSource, { controls: { disable: true } })
});

export const Usage = meta.story({ ...demo(ComboboxUsage, ComboboxUsageSource) });

Usage.test('interaction', async ({ canvasElement }) => {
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

export const States = meta.story({ ...demo(ComboboxStates, ComboboxStatesSource) });

States.test('interaction', async ({ canvasElement }) => {
	const canvas = within(canvasElement);
	await expect(canvas.getByRole('combobox', { name: /Invalid/ })).toBeInvalid();
	await expect(canvas.getByRole('combobox', { name: /Disabled/ })).toBeDisabled();
});
