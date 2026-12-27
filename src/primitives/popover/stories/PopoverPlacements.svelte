<script lang="ts">
	import Popover from '#lib/primitives/popover/Popover.svelte';

	import Button from '#lib/primitives/button/Button.svelte';
	import { P, H3 } from '#lib/primitives/typography';
</script>

<div style="display: flex; flex-wrap: wrap; align-items: center; gap: var(--gap-md)">
	{#each ['top', 'bottom', 'left', 'right'] as const as placement (placement)}
		<Popover {placement} labelledby="popover-{placement}">
			{#snippet trigger(props)}
				<Button variant="outline" {...props}>{placement}</Button>
			{/snippet}
			<H3 id="popover-{placement}">Placed {placement}</H3>
			<P>Press Escape to close.</P>
		</Popover>
	{/each}
</div>
