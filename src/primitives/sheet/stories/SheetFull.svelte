<script lang="ts">
	import Sheet from '#lib/primitives/sheet/Sheet.svelte';

	import { Button } from '#lib/primitives/button';
	import { Switch } from '#lib/primitives/form';
	import { H2 } from '#lib/primitives/typography';

	import XIcon from 'phosphor-svelte/lib/XIcon';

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
</script>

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

<style>
	@layer bd.components {
		.stage {
			inline-size: 34rem;
			max-inline-size: 100%;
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
