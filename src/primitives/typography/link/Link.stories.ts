import { demo } from '#lib/testing/story/demo';
import { expect, fn, userEvent, within } from 'storybook/test';
import Link from '#lib/primitives/typography/link/Link.svelte';
import preview from '../../../../.storybook/preview';
import LinkPlain from '#lib/primitives/typography/link/stories/LinkPlain.svelte';
import LinkPlainSource from '#lib/primitives/typography/link/stories/LinkPlain.svelte?raw';
import LinkInASentence from '#lib/primitives/typography/link/stories/LinkInASentence.svelte';
import LinkInASentenceSource from '#lib/primitives/typography/link/stories/LinkInASentence.svelte?raw';
import { createRawSnippet } from 'svelte';

const readTheDocs = createRawSnippet(() => ({ render: () => '<span>Read the docs</span>' }));

const meta = preview.meta({
	title: 'Primitives/Typography/Link',
	component: Link,
	argTypes: {
		variant: { control: 'select', options: ['primary', 'secondary', 'plain'] },
		children: { control: false }
	},
	args: {
		children: readTheDocs,
		href: '#docs',
		onclick: fn((event: MouseEvent) => event.preventDefault())
	}
});

export const Primary = meta.story();

Primary.test('interaction', async ({ args, canvasElement }) => {
	const link = within(canvasElement).getByRole('link', { name: 'Read the docs' });
	await userEvent.click(link);
	await expect(args.onclick).toHaveBeenCalledOnce();
});

export const Secondary = meta.story({ args: { variant: 'secondary' } });

export const Plain = meta.story({ ...demo(LinkPlain, LinkPlainSource) });

export const InASentence = meta.story({
	name: 'In a sentence',
	...demo(LinkInASentence, LinkInASentenceSource)
});
