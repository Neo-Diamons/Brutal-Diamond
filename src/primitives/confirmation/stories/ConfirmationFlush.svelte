<script lang="ts">
	import Confirmation from '#lib/primitives/confirmation/Confirmation.svelte';

	import type { ComponentProps } from 'svelte';

	let { onconfirm }: ComponentProps<typeof Confirmation> = $props();
</script>

<Confirmation itemName="Item" flush {onconfirm} />
