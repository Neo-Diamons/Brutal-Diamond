import { demo } from '#lib/testing/story/demo';
import { expect, userEvent, within } from 'storybook/test';
import { Accordion } from '#lib/primitives/accordion';
import preview from '../../../.storybook/preview';
import AccordionOpenByDefault from '#lib/primitives/accordion/stories/AccordionOpenByDefault.svelte';
import AccordionOpenByDefaultSource from '#lib/primitives/accordion/stories/AccordionOpenByDefault.svelte?raw';
import AccordionWithBadge from '#lib/primitives/accordion/stories/AccordionWithBadge.svelte';
import AccordionWithBadgeSource from '#lib/primitives/accordion/stories/AccordionWithBadge.svelte?raw';
import AccordionDisabled from '#lib/primitives/accordion/stories/AccordionDisabled.svelte';
import AccordionDisabledSource from '#lib/primitives/accordion/stories/AccordionDisabled.svelte?raw';
import AccordionHeadingLevel from '#lib/primitives/accordion/stories/AccordionHeadingLevel.svelte';
import AccordionHeadingLevelSource from '#lib/primitives/accordion/stories/AccordionHeadingLevel.svelte?raw';
import AccordionExpandAndCollapseAll from '#lib/primitives/accordion/stories/AccordionExpandAndCollapseAll.svelte';
import AccordionExpandAndCollapseAllSource from '#lib/primitives/accordion/stories/AccordionExpandAndCollapseAll.svelte?raw';
import AccordionUsage from '#lib/primitives/accordion/stories/AccordionUsage.svelte';
import AccordionUsageSource from '#lib/primitives/accordion/stories/AccordionUsage.svelte?raw';
import AccordionShowcase from '#lib/primitives/accordion/stories/AccordionShowcase.svelte';
import AccordionShowcaseSource from '#lib/primitives/accordion/stories/AccordionShowcase.svelte?raw';

const meta = preview.meta({
	title: 'Primitives/Accordion',
	subcomponents: { 'Accordion.Item': Accordion.Item },
	component: Accordion.Root,
	argTypes: { multiple: { control: 'boolean' } }
});

export const Showcase = meta.story({
	...demo(AccordionShowcase, AccordionShowcaseSource, { controls: { disable: true } })
});

export const Usage = meta.story({ ...demo(AccordionUsage, AccordionUsageSource) });

Usage.test('interaction', async ({ canvasElement }) => {
	const canvas = within(canvasElement);
	await expect(canvas.getByText(/schema: valid/)).not.toBeVisible();
	await userEvent.click(canvas.getByText('1. Validate request'));
	await expect(canvas.getByText(/schema: valid/)).toBeVisible();
	await userEvent.click(canvas.getByText('4. Charge card'));
	await expect(canvas.getByText(/schema: valid/)).not.toBeVisible();
	await expect(canvas.getByText(/card_declined/)).toBeVisible();
});

export const Multiple = meta.story({
	...demo(AccordionUsage, AccordionUsageSource),
	args: { multiple: true }
});

Multiple.test('interaction', async ({ canvasElement }) => {
	const canvas = within(canvasElement);
	await userEvent.click(canvas.getByText('1. Validate request'));
	await userEvent.click(canvas.getByText('4. Charge card'));
	await expect(canvas.getByText(/schema: valid/)).toBeVisible();
	await expect(canvas.getByText(/card_declined/)).toBeVisible();
});

export const OpenByDefault = meta.story({
	name: 'Open by default',
	...demo(AccordionOpenByDefault, AccordionOpenByDefaultSource)
});

OpenByDefault.test('interaction', async ({ canvasElement }) => {
	const canvas = within(canvasElement);
	await expect(canvas.getByText(/card_declined/)).toBeVisible();
	await expect(canvas.getByText(/schema: valid/)).not.toBeVisible();
});

export const Disabled = meta.story({ ...demo(AccordionDisabled, AccordionDisabledSource) });

Disabled.test('interaction', async ({ canvasElement }) => {
	const canvas = within(canvasElement);
	await userEvent.click(canvas.getByText('5. Send confirmation email'));
	await expect(canvas.getByText(/skipped: previous step failed/)).not.toBeVisible();
	await userEvent.click(canvas.getByText('4. Charge card'));
	await expect(canvas.getByText(/card_declined/)).toBeVisible();
});

export const WithBadge = meta.story({
	name: 'With badge',
	...demo(AccordionWithBadge, AccordionWithBadgeSource),
	args: { multiple: true }
});

WithBadge.test('interaction', async ({ canvasElement }) => {
	const canvas = within(canvasElement);
	await expect(canvas.getByText('FAILED')).toBeVisible();
	await expect(canvas.getByText('1204 ms')).toBeVisible();
	await expect(canvas.getAllByText('OK')).toHaveLength(2);
});

export const HeadingLevel = meta.story({
	name: 'Heading level',
	...demo(AccordionHeadingLevel, AccordionHeadingLevelSource)
});

HeadingLevel.test('interaction', async ({ canvasElement }) => {
	const canvas = within(canvasElement);
	await expect(canvas.getAllByRole('heading', { level: 3 })).toHaveLength(5);
});

export const ExpandAndCollapseAll = meta.story({
	name: 'Expand and collapse all',
	...demo(AccordionExpandAndCollapseAll, AccordionExpandAndCollapseAllSource),
	args: { multiple: true }
});

ExpandAndCollapseAll.test('interaction', async ({ canvasElement }) => {
	const canvas = within(canvasElement);
	await userEvent.click(canvas.getByRole('button', { name: 'Expand all' }));
	await expect(canvas.getByText(/schema: valid/)).toBeVisible();
	await expect(canvas.getByText(/skipped: previous step failed/)).toBeVisible();
	await userEvent.click(canvas.getByRole('button', { name: 'Collapse all' }));
	await expect(canvas.getByText(/schema: valid/)).not.toBeVisible();
	await expect(canvas.getByText(/card_declined/)).not.toBeVisible();
});
