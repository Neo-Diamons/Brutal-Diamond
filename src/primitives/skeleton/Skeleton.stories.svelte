<script module lang="ts">
	import { defineMeta } from '@storybook/addon-svelte-csf';
	import { expect, within } from 'storybook/test';

	import { Avatar } from '#lib/primitives/avatar';
	import { Badge } from '#lib/primitives/badge';
	import { Button } from '#lib/primitives/button';
	import { Card } from '#lib/primitives/card';
	import { Input, Slider, Switch, Textarea } from '#lib/primitives/form';
	import { Notice } from '#lib/primitives/notice';
	import { Progress } from '#lib/primitives/progress';
	import { H3, Link, P } from '#lib/primitives/typography';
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

<Story
	name="Around components"
	play={async ({ canvasElement }) => {
		await expect(canvasElement.querySelectorAll('[data-skeleton]').length).toBe(14);
		await expect(canvasElement.querySelector('button[data-skeleton]')).toHaveProperty(
			'inert',
			true
		);
		await expect(canvasElement.querySelector('input[type="range"][data-skeleton]')).not.toBeNull();
	}}
>
	{#snippet template()}
		<div style="display: grid; gap: 1rem; width: 28rem">
			<Switch label="Loading" bind:checked={loading} />
			<Notice variant="info" {@attach skeleton(loading)}>
				Your changes are saved automatically every few seconds.
			</Notice>
			<Card.Root>
				<Card.Header>
					<div style="display: flex; align-items: center; gap: 1rem">
						<Avatar name="Ada Lovelace" {@attach skeleton(loading)} />
						<div style="display: grid; gap: 0.25rem; justify-items: start">
							<H3 {@attach skeleton(loading)}>Ada Lovelace</H3>
							<Badge variant="secondary" {@attach skeleton(loading)}>Maintainer</Badge>
						</div>
					</div>
				</Card.Header>
				<Card.Content>
					<P {@attach skeleton(loading)}>
						Writes the analytical engine notes and reviews every pull request before it ships.
					</P>
					<Link href="#profile" {@attach skeleton(loading)}>View public profile</Link>
					<Input
						id="skeleton-email"
						label="Email"
						value="ada@example.com"
						{@attach skeleton(loading)}
					/>
					<Switch label="Email notifications" checked {@attach skeleton(loading)} />
					<Switch label="Weekly digest" {@attach skeleton(loading)} />
					<Slider
						label="Review load"
						min={0}
						max={100}
						value={60}
						showValue
						{@attach skeleton(loading)}
					/>
					<Progress label="Profile completion" value={80} showValue {@attach skeleton(loading)} />
					<Textarea label="Bio" rows={3} value="Mathematician." {@attach skeleton(loading)} />
				</Card.Content>
				<Card.Footer>
					<Button variant="outline" {@attach skeleton(loading)}>Cancel</Button>
					<Button {@attach skeleton(loading)}>Save changes</Button>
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
