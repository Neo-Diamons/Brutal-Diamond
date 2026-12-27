import { demo } from '#lib/testing/story/demo';
import { expect, fn, userEvent, within } from 'storybook/test';
import Link from '#lib/primitives/typography/link/Link.svelte';
import preview from '../../../../.storybook/preview';
import LinkInASentence from '#lib/primitives/typography/link/stories/LinkInASentence.svelte';
import LinkInASentenceSource from '#lib/primitives/typography/link/stories/LinkInASentence.svelte?raw';
import { createRawSnippet } from 'svelte';
import LinkShowcase from '#lib/primitives/typography/link/stories/LinkShowcase.svelte';
import LinkShowcaseSource from '#lib/primitives/typography/link/stories/LinkShowcase.svelte?raw';
import LinkVariants from '#lib/primitives/typography/link/stories/LinkVariants.svelte';
import LinkVariantsSource from '#lib/primitives/typography/link/stories/LinkVariants.svelte?raw';

const readTheDocs = createRawSnippet(() => ({ render: () => '<span>Read the docs</span>' }));

const meta = preview.meta({
	title: 'Primitives/Typography/Link',
	component: Link,
	argTypes: {
		href: { description: 'URL the link points to.' },
		onclick: { description: 'Called when the link is clicked.' },
		variant: { control: 'select', options: ['primary', 'secondary', 'plain'] },
		children: { control: false }
	},
	args: {
		children: readTheDocs,
		href: '#docs',
		onclick: fn((event: MouseEvent) => event.preventDefault())
	}
});

export const Showcase = meta.story({
	...demo(LinkShowcase, LinkShowcaseSource, { controls: { disable: true } })
});

export const Usage = meta.story();

Usage.test('interaction', async ({ args, canvasElement }) => {
	const link = within(canvasElement).getByRole('link', { name: 'Read the docs' });
	await userEvent.click(link);
	await expect(args.onclick).toHaveBeenCalledOnce();
});

export const Variants = meta.story({ ...demo(LinkVariants, LinkVariantsSource) });

export const InASentence = meta.story({
	name: 'In a sentence',
	...demo(LinkInASentence, LinkInASentenceSource)
});
