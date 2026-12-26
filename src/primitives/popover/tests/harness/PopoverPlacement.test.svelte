<script lang="ts">
	import Popover, { type PopoverPlacement } from '#lib/primitives/popover/Popover.svelte';

	let {
		placement,
		spot = 'left: 50%; top: 50%',
		triggerStyle
	}: {
		placement: PopoverPlacement;
		spot?: string;
		triggerStyle?: string;
	} = $props();
</script>

<div style="position: fixed; {spot}">
	<Popover {placement} label="Filters">
		{#snippet trigger(props)}
			<button type="button" style={triggerStyle} {...props}>Filters</button>
		{/snippet}
		<p>Popover body</p>
	</Popover>
</div>
