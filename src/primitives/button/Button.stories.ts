import { demo } from '#lib/testing/story/demo';
import { expect, fn, userEvent, within } from 'storybook/test';
import Button from '#lib/primitives/button/Button.svelte';
import preview from '../../../.storybook/preview';
import ButtonSizes from '#lib/primitives/button/stories/ButtonSizes.svelte';
import ButtonSizesSource from '#lib/primitives/button/stories/ButtonSizes.svelte?raw';
import ButtonBlock from '#lib/primitives/button/stories/ButtonBlock.svelte';
import ButtonBlockSource from '#lib/primitives/button/stories/ButtonBlock.svelte?raw';
import { createRawSnippet } from 'svelte';
import ButtonIcon from '#lib/primitives/button/stories/ButtonIcon.svelte';
import ButtonIconSource from '#lib/primitives/button/stories/ButtonIcon.svelte?raw';
import ButtonWithIcon from '#lib/primitives/button/stories/ButtonWithIcon.svelte';
import ButtonWithIconSource from '#lib/primitives/button/stories/ButtonWithIcon.svelte?raw';

const clickMe = createRawSnippet(() => ({ render: () => '<span>Click me</span>' }));

// @ts-expect-error -- The union of element and link props is too complex for TypeScript.
const meta = preview.meta({
	title: 'Primitives/Button',
	component: Button,
	argTypes: {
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
export const Primary = meta.story();

Primary.test('interaction', async ({ args, canvasElement }) => {
	await userEvent.click(within(canvasElement).getByRole('button', { name: 'Click me' }));
	await expect(args.onclick).toHaveBeenCalledOnce();
});

export const Secondary = meta.story({ args: { variant: 'secondary' } });

export const Outline = meta.story({ args: { variant: 'outline' } });

export const Destructive = meta.story({ args: { variant: 'destructive' } });

export const Ghost = meta.story({ args: { variant: 'ghost' } });

export const Link = meta.story({ args: { variant: 'link' } });

export const Sizes = meta.story({ ...demo(ButtonSizes, ButtonSizesSource) });

export const Block = meta.story({ ...demo(ButtonBlock, ButtonBlockSource) });

export const Icon = meta.story({
	...demo(ButtonIcon, ButtonIconSource),
	args: { icon: true, 'aria-label': 'Menu' }
});

Icon.test('interaction', async ({ args, canvasElement }) => {
	await userEvent.click(within(canvasElement).getByRole('button', { name: 'Menu' }));
	await expect(args.onclick).toHaveBeenCalledOnce();
});

export const WithIcon = meta.story({
	name: 'With icon',
	...demo(ButtonWithIcon, ButtonWithIconSource)
});

export const Disabled = meta.story({ args: { disabled: true } });

export const AsLink = meta.story({ name: 'As link', args: { href: '#' } });

export const Pressed = meta.story({ args: { 'aria-pressed': true } });

export const CurrentPage = meta.story({
	name: 'Current page',
	args: { href: '#', 'aria-current': 'page' }
});
