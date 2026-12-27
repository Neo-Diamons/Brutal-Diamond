<script lang="ts">
	import Tooltip from '#lib/primitives/tooltip/Tooltip.svelte';

	import Button from '#lib/primitives/button/Button.svelte';
</script>

<div class="cross">
	{#each ['top', 'left', 'right', 'bottom'] as const as placement (placement)}
		<div class={placement}>
			<Tooltip {placement}>
				{#snippet trigger({ describedby })}
					<Button variant="outline" aria-describedby={describedby}>{placement}</Button>
				{/snippet}
				Tooltip on the {placement}.
			</Tooltip>
		</div>
	{/each}
</div>

<style>
	.cross {
		display: grid;
		grid-template-areas:
			'. top .'
			'left . right'
			'. bottom .';
		justify-items: center;
		align-items: center;
		gap: var(--gap-lg);
	}

	.top {
		grid-area: top;
	}

	.left {
		grid-area: left;
	}

	.right {
		grid-area: right;
	}

	.bottom {
		grid-area: bottom;
	}
</style>
