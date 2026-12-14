<script lang="ts">
	import { Button, Dialog, Popover } from '#lib/primitives';

	let popoverOpen = $state(false);
	let dialogOpen = $state(false);
</script>

<Popover label="Filters" bind:open={popoverOpen}>
	{#snippet trigger(props)}
		<button type="button" {...props}>Filters</button>
	{/snippet}
	<p>Popover body</p>
	<Button onclick={() => (popoverOpen = false)}>Apply</Button>
</Popover>

<button type="button">Elsewhere</button>

<Dialog label="Settings" bind:open={dialogOpen}>
	{#snippet trigger({ open })}
		<button type="button" onclick={open}>Open dialog</button>
	{/snippet}
	<p>Dialog body</p>
	<Button onclick={() => (dialogOpen = false)}>Done</Button>
</Dialog>
