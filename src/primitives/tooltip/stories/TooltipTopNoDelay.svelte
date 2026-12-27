<script lang="ts">
	import Tooltip from '#lib/primitives/tooltip/Tooltip.svelte';

	import Link from '#lib/primitives/typography/link/Link.svelte';
	import P from '#lib/primitives/typography/p/P.svelte';

	import type { ComponentProps } from 'svelte';

	let args: ComponentProps<typeof Tooltip> = $props();
</script>

<div>
	<P>
		Hover
		<Tooltip {...args}>
			{#snippet trigger({ describedby })}
				<Link href="https://svelte.dev" aria-describedby={describedby}>this link</Link>
			{/snippet}
			A quick preview of where it leads.
		</Tooltip>
		for a preview.
	</P>
</div>
