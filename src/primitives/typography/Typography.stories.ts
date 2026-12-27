import { demo } from '#lib/testing/story/demo';
import { H1, H2, H3, P, Caption, Label } from '#lib/primitives/typography';
import preview from '../../../.storybook/preview';
import TypographyHeadings from '#lib/primitives/typography/stories/TypographyHeadings.svelte';
import TypographyHeadingsSource from '#lib/primitives/typography/stories/TypographyHeadings.svelte?raw';
import TypographyShowcase from '#lib/primitives/typography/stories/TypographyShowcase.svelte';
import TypographyShowcaseSource from '#lib/primitives/typography/stories/TypographyShowcase.svelte?raw';
import TypographyText from '#lib/primitives/typography/stories/TypographyText.svelte';
import TypographyTextSource from '#lib/primitives/typography/stories/TypographyText.svelte?raw';
import TypographyUsage from '#lib/primitives/typography/stories/TypographyUsage.svelte';
import TypographyUsageSource from '#lib/primitives/typography/stories/TypographyUsage.svelte?raw';

const meta = preview.meta({
	title: 'Primitives/Typography/Text',
	component: H1,
	subcomponents: { H2, H3, P, Caption, Label }
});

export const Showcase = meta.story({
	...demo(TypographyShowcase, TypographyShowcaseSource, { controls: { disable: true } })
});

export const Usage = meta.story({ ...demo(TypographyUsage, TypographyUsageSource) });

export const Headings = meta.story({ ...demo(TypographyHeadings, TypographyHeadingsSource) });

export const Text = meta.story({
	name: 'Text styles',
	...demo(TypographyText, TypographyTextSource)
});
