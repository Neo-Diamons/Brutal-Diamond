import { demo } from '#lib/testing/story/demo';
import { expect, fn, userEvent, within } from 'storybook/test';
import Button from '#lib/primitives/button/Button.svelte';
import preview from '../../../.storybook/preview';
import ButtonSizes from '#lib/primitives/button/stories/ButtonSizes.svelte';
import ButtonSizesSource from '#lib/primitives/button/stories/ButtonSizes.svelte?raw';
import ButtonBlock from '#lib/primitives/button/stories/ButtonBlock.svelte';
import ButtonBlockSource from '#lib/primitives/button/stories/ButtonBlock.svelte?raw';
import { createRawSnippet } from 'svelte';
import ButtonIcons from '#lib/primitives/button/stories/ButtonIcons.svelte';
import ButtonIconsSource from '#lib/primitives/button/stories/ButtonIcons.svelte?raw';
import ButtonShowcase from '#lib/primitives/button/stories/ButtonShowcase.svelte';
import ButtonShowcaseSource from '#lib/primitives/button/stories/ButtonShowcase.svelte?raw';
import ButtonStates from '#lib/primitives/button/stories/ButtonStates.svelte';
import ButtonStatesSource from '#lib/primitives/button/stories/ButtonStates.svelte?raw';
import ButtonVariants from '#lib/primitives/button/stories/ButtonVariants.svelte';
import ButtonVariantsSource from '#lib/primitives/button/stories/ButtonVariants.svelte?raw';

const clickMe = createRawSnippet(() => ({ render: () => '<span>Click me</span>' }));

// @ts-expect-error -- The union of element and link props is too complex for TypeScript.
const meta = preview.meta({
	title: 'Primitives/Button',
	component: Button,
	argTypes: {
		onclick: { description: 'Called when the button is clicked.' },
		variant: {
			control: 'select',
			options: ['primary', 'secondary', 'outline', 'destructive', 'ghost', 'link']
		},
		size: { control: 'inline-radio', options: ['sm', 'md', 'lg'] },
		block: { control: 'boolean' },
		children: { control: false }
	},
	// @ts-expect-error -- The union of element and link props is too complex for TypeScript.
	args: { children: clickMe, onclick: fn() }
});

// @ts-expect-error -- The union of element and link props is too complex for TypeScript.
export const Showcase = meta.story({
	...demo(ButtonShowcase, ButtonShowcaseSource, { controls: { disable: true } })
});

export const Usage = meta.story();

Usage.test('interaction', async ({ args, canvasElement }) => {
	await userEvent.click(within(canvasElement).getByRole('button', { name: 'Click me' }));
	await expect(args.onclick).toHaveBeenCalledOnce();
});

export const Variants = meta.story({ ...demo(ButtonVariants, ButtonVariantsSource) });

export const Sizes = meta.story({ ...demo(ButtonSizes, ButtonSizesSource) });

export const States = meta.story({ ...demo(ButtonStates, ButtonStatesSource) });

export const Icons = meta.story({ ...demo(ButtonIcons, ButtonIconsSource) });

Icons.test('interaction', async ({ args, canvasElement }) => {
	await userEvent.click(within(canvasElement).getByRole('button', { name: 'Open menu' }));
	await expect(args.onclick).toHaveBeenCalledOnce();
});

export const Block = meta.story({ ...demo(ButtonBlock, ButtonBlockSource) });

export const AsLink = meta.story({ name: 'As link', args: { href: '#' } });
