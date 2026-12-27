<script lang="ts">
	import Tooltip from '#lib/primitives/tooltip/Tooltip.svelte';

	import Link from '#lib/primitives/typography/link/Link.svelte';
	import P from '#lib/primitives/typography/p/P.svelte';

	import type { ComponentProps } from 'svelte';

	let args: ComponentProps<typeof Tooltip> = $props();
</script>

<div>
	<P>
		Built with
		<Tooltip {...args}>
			{#snippet trigger({ describedby })}
				<Link href="https://svelte.dev" aria-describedby={describedby}>Svelte</Link>
			{/snippet}
			Svelte: a compiler-based framework for building user interfaces.
		</Tooltip>
		and a handful of CSS variables.
	</P>
</div>
