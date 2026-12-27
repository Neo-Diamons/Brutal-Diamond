import { demo } from '#lib/testing/story/demo';
import { deviceActions } from '#lib/testing/story/devices';
import { Card } from '#lib/primitives/card';
import preview from '../../../.storybook/preview';
import CardUsage from '#lib/primitives/card/stories/CardUsage.svelte';
import CardUsageSource from '#lib/primitives/card/stories/CardUsage.svelte?raw';
import CardScrollingContent from '#lib/primitives/card/stories/CardScrollingContent.svelte';
import CardScrollingContentSource from '#lib/primitives/card/stories/CardScrollingContent.svelte?raw';
import CardHeaderActions from '#lib/primitives/card/stories/CardHeaderActions.svelte';
import CardHeaderActionsSource from '#lib/primitives/card/stories/CardHeaderActions.svelte?raw';
import CardFlushFooter from '#lib/primitives/card/stories/CardFlushFooter.svelte';
import CardFlushFooterSource from '#lib/primitives/card/stories/CardFlushFooter.svelte?raw';
import CardWithMedia from '#lib/primitives/card/stories/CardWithMedia.svelte';
import CardWithMediaSource from '#lib/primitives/card/stories/CardWithMedia.svelte?raw';
import CardOverlay from '#lib/primitives/card/stories/CardOverlay.svelte';
import CardOverlaySource from '#lib/primitives/card/stories/CardOverlay.svelte?raw';
import CardMediaRatios from '#lib/primitives/card/stories/CardMediaRatios.svelte';
import CardMediaRatiosSource from '#lib/primitives/card/stories/CardMediaRatios.svelte?raw';
import CardBrokenMedia from '#lib/primitives/card/stories/CardBrokenMedia.svelte';
import CardBrokenMediaSource from '#lib/primitives/card/stories/CardBrokenMedia.svelte?raw';
import CardHorizontalScroll from '#lib/primitives/card/stories/CardHorizontalScroll.svelte';
import CardHorizontalScrollSource from '#lib/primitives/card/stories/CardHorizontalScroll.svelte?raw';
import CardShowcase from '#lib/primitives/card/stories/CardShowcase.svelte';
import CardShowcaseSource from '#lib/primitives/card/stories/CardShowcase.svelte?raw';

// @ts-expect-error -- The union of element and link props is too complex for TypeScript.
const meta = preview.meta({
	title: 'Primitives/Card',
	subcomponents: {
		'Card.Media': Card.Media,
		'Card.Header': Card.Header,
		'Card.Content': Card.Content,
		'Card.Footer': Card.Footer
	},
	component: Card.Root
});

// @ts-expect-error -- The union of element and link props is too complex for TypeScript.
export const Showcase = meta.story({
	...demo(CardShowcase, CardShowcaseSource, { controls: { disable: true } })
});

export const Usage = meta.story({ ...demo(CardUsage, CardUsageSource) });

export const HeaderActions = meta.story({
	name: 'Header actions',
	...demo(CardHeaderActions, CardHeaderActionsSource)
});

export const FlushFooter = meta.story({
	name: 'Flush footer',
	...demo(CardFlushFooter, CardFlushFooterSource)
});

export const ScrollingContent = meta.story({
	name: 'Scrolling content',
	...demo(CardScrollingContent, CardScrollingContentSource)
});

export const WithMedia = meta.story({
	name: 'With media',
	...demo(CardWithMedia, CardWithMediaSource)
});

export const MediaRatios = meta.story({
	name: 'Media ratios',
	...demo(CardMediaRatios, CardMediaRatiosSource)
});

export const BrokenMedia = meta.story({
	name: 'Broken media',
	...demo(CardBrokenMedia, CardBrokenMediaSource)
});

export const Overlay = meta.story({ ...demo(CardOverlay, CardOverlaySource) });

export const HorizontalScroll = meta.story({
	name: 'Horizontal scroll',
	...demo(CardHorizontalScroll, CardHorizontalScrollSource, {
		docs: { canvas: { additionalActions: deviceActions('40rem') } }
	})
});
