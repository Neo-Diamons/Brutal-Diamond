<script lang="ts">
	import { Button } from '#lib/primitives/button';
	import { Checkbox } from '#lib/primitives/form';
	import { H2 } from '#lib/primitives/typography';
	import XIcon from 'phosphor-svelte/lib/XIcon';
	import Sheet from '#lib/primitives/sheet/Sheet.svelte';

	let open = $state(false);

	let failed = $state(true);

	let mine = $state(false);

	let recent = $state(false);
</script>

<div class="stage">
	<Button onclick={() => (open = true)}>Filters</Button>
	<Sheet label="Filters" bind:open>
		<div class="content">
			<header class="head">
				<H2>Filters</H2>
				<Button variant="outline" icon aria-label="Close filters" onclick={() => (open = false)}>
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
