<script module lang="ts">
	import { defineMeta } from '@storybook/addon-svelte-csf';
	import { expect, userEvent, within } from 'storybook/test';

	import { Button } from '#lib/primitives/button';
	import { Checkbox, Switch } from '#lib/primitives/form';
	import { H2 } from '#lib/primitives/typography';
	import XIcon from 'phosphor-svelte/lib/XIcon';
	import Sheet from './Sheet.svelte';

	const { Story } = defineMeta({
		title: 'Primitives/Sheet',
		component: Sheet,
		parameters: { layout: 'fullscreen' }
	});
</script>

<script lang="ts">
	let open = $state(false);
	let fullOpen = $state(false);
	let preferences = $state(
		[
			'Email notifications',
			'Push notifications',
			'Weekly digest',
			'Mentions only',
			'Sound effects',
			'Compact lists',
			'Show previews',
			'Auto-save drafts',
			'Two-factor prompts',
			'Share usage data'
		].map((name, index) => ({ name, on: index % 3 === 0 }))
	);
	let failed = $state(true);
	let mine = $state(false);
	let recent = $state(false);
</script>

<Story
	name="Default"
	play={async ({ canvasElement }) => {
		const canvas = within(canvasElement);

		await expect(canvas.queryByRole('dialog', { name: 'Filters' })).toBeNull();
		await userEvent.click(canvas.getByRole('button', { name: 'Filters' }));
		await expect(await canvas.findByRole('dialog', { name: 'Filters' })).toBeVisible();
		await userEvent.click(canvas.getByRole('button', { name: 'Apply' }));
		await expect(canvas.queryByRole('button', { name: 'Close Filters' })).toBeNull();
	}}
>
	{#snippet template()}
		<div class="stage">
			<Button onclick={() => (open = true)}>Filters</Button>
			<Sheet label="Filters" bind:open>
				<div class="content">
					<header class="head">
						<H2>Filters</H2>
						<Button
							variant="outline"
							icon
							aria-label="Close filters"
							onclick={() => (open = false)}
						>
							<XIcon weight="bold" aria-hidden="true" />
						</Button>
					</header>
					<div class="options">
						<Checkbox label="Failed steps only" bind:checked={failed} />
						<Checkbox label="Started by me" bind:checked={mine} />
						<Checkbox label="Last 24 hours" bind:checked={recent} />
					</div>
					<footer class="actions">
						<Button
							variant="outline"
							onclick={() => ((failed = false), (mine = false), (recent = false))}
						>
							Reset
						</Button>
						<Button onclick={() => (open = false)}>Apply</Button>
					</footer>
				</div>
			</Sheet>
		</div>
	{/snippet}
</Story>

<Story
	name="Full"
	play={async ({ canvasElement }) => {
		const canvas = within(canvasElement);

		await userEvent.click(canvas.getByRole('button', { name: 'Open settings' }));
		const dialog = await canvas.findByRole('dialog', { name: 'Settings' });
		await expect(dialog).toBeVisible();
		await expect(dialog.getBoundingClientRect().height).toBe(
			dialog.parentElement!.getBoundingClientRect().height
		);
		await expect(dialog.scrollHeight).toBeGreaterThan(dialog.clientHeight);
		await userEvent.click(canvas.getByRole('switch', { name: 'Email notifications' }));
		await expect(canvas.getByRole('switch', { name: 'Email notifications' })).not.toBeChecked();
		await userEvent.click(canvas.getByRole('button', { name: 'Done' }));
		await expect(canvas.queryByRole('button', { name: 'Close Settings' })).toBeNull();
	}}
>
	{#snippet template()}
		<div class="stage tall">
			<Button onclick={() => (fullOpen = true)}>Open settings</Button>
			<Sheet label="Settings" bind:open={fullOpen} full>
				<div class="content">
					<header class="head sticky">
						<H2>Settings</H2>
						<Button
							variant="outline"
							icon
							aria-label="Close settings"
							onclick={() => (fullOpen = false)}
						>
							<XIcon weight="bold" aria-hidden="true" />
						</Button>
					</header>
					<div class="options">
						{#each preferences as preference (preference.name)}
							<Switch label={preference.name} bind:checked={preference.on} />
						{/each}
					</div>
					<footer class="actions single">
						<Button onclick={() => (fullOpen = false)}>Done</Button>
					</footer>
				</div>
			</Sheet>
		</div>
	{/snippet}
</Story>

<style>
	@layer bd.components {
		.stage {
			position: relative;
			display: flex;
			align-items: center;
			justify-content: center;
			height: 28rem;
		}
		.stage.tall {
			height: 24rem;
		}
		.stage > :global(.btn) {
			width: auto;
		}
		.content {
			display: flex;
			flex-direction: column;
			max-inline-size: 32rem;
			margin-inline: auto;
		}
		.head,
		.options,
		.actions {
			padding: var(--space-5) var(--space-6);
		}
		.head {
			display: flex;
			align-items: center;
			justify-content: space-between;
			border-block-end: var(--border-thin);
		}
		.head.sticky {
			position: sticky;
			inset-block-start: 0;
			z-index: 1;
			background: var(--sheet-bg);
		}
		.actions.single {
			grid-template-columns: 1fr;
		}
		.head :global(h2) {
			margin: 0;
		}
		.options {
			display: flex;
			flex-direction: column;
			gap: var(--gap-md);
		}
		.actions {
			display: grid;
			grid-template-columns: 1fr 1fr;
			gap: var(--gap-md);
			border-block-start: var(--border-thin);
		}
		.actions :global(.btn) {
			width: 100%;
		}
	}
</style>
