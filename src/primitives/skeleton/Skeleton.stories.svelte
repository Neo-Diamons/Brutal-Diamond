<script module lang="ts">
	import { defineMeta } from '@storybook/addon-svelte-csf';
	import { expect, within } from 'storybook/test';

	import { Button } from '#lib/primitives/button';
	import { Card } from '#lib/primitives/card';
	import { Switch } from '#lib/primitives/form';
	import { H3, P } from '#lib/primitives/typography';
	import Skeleton, { skeleton } from './Skeleton.svelte';

	const { Story } = defineMeta({
		title: 'Primitives/Skeleton',
		component: Skeleton,
		argTypes: {
			shape: { control: 'select', options: ['text', 'rect', 'circle'] },
			width: { control: 'text' },
			height: { control: 'text' }
		}
	});
</script>

<script lang="ts">
	let loading = $state(true);
</script>

<Story
	name="Text"
	play={async ({ canvasElement }) => {
		await expect(within(canvasElement).queryByRole('presentation')).toBeNull();
		await expect(canvasElement.querySelector('.skeleton')).toBeVisible();
	}}
>
	{#snippet template()}
		<div style="display: grid; gap: 0.5rem; width: 20rem" aria-busy="true">
			<Skeleton width="40%" />
			<Skeleton />
			<Skeleton width="70%" />
		</div>
	{/snippet}
</Story>

<Story name="Paragraph">
	{#snippet template()}
		<div style="width: 20rem"><Skeleton lines={3} /></div>
	{/snippet}
</Story>

<Story name="Around content">
	{#snippet template()}
		<div style="display: grid; gap: 1rem; width: 24rem">
			<Switch label="Loading" bind:checked={loading} />
			<Card.Root>
				<Card.Header>
					<H3 {@attach skeleton(loading)}>Weekly report</H3>
				</Card.Header>
				<Card.Content>
					<P {@attach skeleton(loading)}>
						Traffic grew by twelve percent this week, driven mostly by organic search.
					</P>
				</Card.Content>
				<Card.Footer>
					<Button variant="outline" {@attach skeleton(loading)}>Dismiss</Button>
					<Button {@attach skeleton(loading)}>Open report</Button>
				</Card.Footer>
			</Card.Root>
		</div>
	{/snippet}
</Story>

<Story name="Shapes">
	{#snippet template()}
		<div style="display: grid; gap: 1rem; width: 20rem">
			<Skeleton />
			<Skeleton shape="rect" />
			<Skeleton shape="circle" />
		</div>
	{/snippet}
</Story>
