<script module lang="ts">
	import { defineMeta } from '@storybook/addon-svelte-csf';
	import { expect, userEvent, within } from 'storybook/test';
	import FunnelIcon from 'phosphor-svelte/lib/FunnelIcon';

	import Button from '#lib/primitives/button/Button.svelte';
	import Checkbox from '#lib/primitives/form/checkbox/Checkbox.svelte';
	import H3 from '#lib/primitives/typography/h3/H3.svelte';
	import P from '#lib/primitives/typography/p/P.svelte';
	import DrawerRoot from './DrawerRoot.svelte';
	import { Drawer } from './index';

	const { Story } = defineMeta({
		title: 'Primitives/Drawer',
		component: DrawerRoot,
		argTypes: {
			orientation: { control: 'inline-radio', options: ['left', 'right', 'top', 'bottom'] },
			open: { control: 'boolean' },
			disabled: { control: 'boolean' }
		}
	});
</script>

{#snippet page()}
	<H3>Build #4821</H3>
	<P>The drawer docks to the edge of this frame.</P>
{/snippet}

{#snippet filters()}
	<div class="stack">
		<Checkbox label="Failed steps only" />
		<Checkbox label="Hide skipped" />
		<Checkbox label="Show durations" checked />
		<Button variant="outline">Reset</Button>
	</div>
{/snippet}

<Story
	name="Default"
	play={async ({ canvasElement }) => {
		const canvas = within(canvasElement);
		await expect(canvas.getByText('Failed steps only')).not.toBeVisible();
		await userEvent.click(canvas.getByRole('button', { name: 'Filters' }));
		await expect(canvas.getByRole('checkbox', { name: 'Failed steps only' })).toBeVisible();
	}}
>
	{#snippet template(args)}
		<div class="stage">
			{@render page()}
			<Drawer.Root {...args}>
				<Drawer.Trigger>Filters</Drawer.Trigger>
				<Drawer.Content>{@render filters()}</Drawer.Content>
			</Drawer.Root>
		</div>
	{/snippet}
</Story>

<Story
	name="Disabled"
	args={{ disabled: true }}
	play={async ({ canvasElement }) => {
		const canvas = within(canvasElement);
		await expect(canvas.getByRole('button', { name: 'Filters' })).toBeDisabled();
	}}
>
	{#snippet template(args)}
		<div class="stage">
			{@render page()}
			<Drawer.Root {...args}>
				<Drawer.Trigger>Filters</Drawer.Trigger>
				<Drawer.Content>{@render filters()}</Drawer.Content>
			</Drawer.Root>
		</div>
	{/snippet}
</Story>

<Story name="Variants" parameters={{ controls: { disable: true } }}>
	{#snippet template()}
		<div class="stage variants">
			{@render page()}
			<div class="row">
				<Drawer.Root orientation="bottom">
					<Drawer.Trigger variant="primary">Deploy</Drawer.Trigger>
					<Drawer.Content>
						<div class="stack">
							<P>Ship to production.</P>
							<Button>Deploy now</Button>
						</div>
					</Drawer.Content>
				</Drawer.Root>
				<Drawer.Root orientation="bottom">
					<Drawer.Trigger variant="secondary">Notes</Drawer.Trigger>
					<Drawer.Content><P>2 flaky tests retried.</P></Drawer.Content>
				</Drawer.Root>
				<Drawer.Root orientation="bottom">
					<Drawer.Trigger variant="outline">Filters</Drawer.Trigger>
					<Drawer.Content>
						<div class="stack">
							<Checkbox label="Failed only" />
							<Checkbox label="Hide skipped" />
						</div>
					</Drawer.Content>
				</Drawer.Root>
				<Drawer.Root orientation="bottom">
					<Drawer.Trigger variant="destructive">Delete</Drawer.Trigger>
					<Drawer.Content>
						<div class="stack">
							<P>Remove this build.</P>
							<Button variant="destructive">Delete build</Button>
						</div>
					</Drawer.Content>
				</Drawer.Root>
			</div>
		</div>
	{/snippet}
</Story>

<Story
	name="Icons"
	parameters={{ controls: { disable: true } }}
	play={async ({ canvasElement }) => {
		const canvas = within(canvasElement);
		const trigger = canvas.getByRole('button', { name: 'No chevron' });
		await expect(trigger).toBeVisible();
		await expect(trigger.querySelector('.chevron')).toBeNull();
	}}
>
	{#snippet template()}
		<div class="stage icons">
			{@render page()}
			<div class="col">
				<Drawer.Root>
					<Drawer.Trigger variant="primary">
						<FunnelIcon weight="bold" aria-hidden="true" />Chevron
					</Drawer.Trigger>
					<Drawer.Content>
						<div class="stack">
							<Checkbox label="Failed only" />
							<Checkbox label="Hide skipped" />
						</div>
					</Drawer.Content>
				</Drawer.Root>
				<Drawer.Root>
					<Drawer.Trigger variant="primary" rotateIcon>
						<FunnelIcon weight="bold" aria-hidden="true" />Rotated
					</Drawer.Trigger>
					<Drawer.Content>
						<div class="stack">
							<P>Notify me on failures.</P>
							<Button variant="outline">Mute for 1 hour</Button>
						</div>
					</Drawer.Content>
				</Drawer.Root>
				<Drawer.Root>
					<Drawer.Trigger variant="primary" chevron={false}>
						<FunnelIcon weight="bold" aria-hidden="true" />No chevron
					</Drawer.Trigger>
					<Drawer.Content>
						<div class="stack">
							<Checkbox label="Dark mode" />
							<Checkbox label="Compact rows" checked />
						</div>
					</Drawer.Content>
				</Drawer.Root>
			</div>
		</div>
	{/snippet}
</Story>

<style>
	.stage {
		position: relative;
		overflow: clip;
		block-size: 24em;
		padding: var(--padding-item);
		transform: translate(0);
		border: var(--border-thin);
		border-radius: var(--radius);
	}

	.variants {
		display: flex;
		flex-direction: column;
		block-size: auto;
		min-block-size: 16em;
	}

	.icons {
		block-size: 32em;
	}

	.row {
		display: flex;
		flex-wrap: wrap;
		justify-content: space-evenly;
		align-items: flex-end;
		gap: var(--gap-md);
		margin-block: auto calc(-1 * var(--space-5));
		margin-inline: calc(-1 * var(--space-7));
		padding-inline: var(--space-7);
		pointer-events: none;
	}

	.col {
		position: absolute;
		inset: 0;
		display: flex;
		flex-direction: column;
		justify-content: space-evenly;
		align-items: flex-end;
		pointer-events: none;
	}

	.row > :global(.drawer),
	.col > :global(.drawer) {
		position: static;
		margin: 0;
	}

	.stack {
		display: flex;
		flex-direction: column;
		gap: var(--gap-md);
	}
</style>
