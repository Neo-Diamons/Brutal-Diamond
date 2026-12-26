<script lang="ts">
	import Sheet from '#lib/primitives/sheet/Sheet.svelte';

	let {
		open = $bindable(false),
		fixed = true,
		full = false,
		tall = false,
		class: className,
		style
	}: {
		open?: boolean;
		fixed?: boolean;
		full?: boolean;
		tall?: boolean;
		class?: string;
		style?: string;
	} = $props();
</script>

<div style="position: relative; height: 20rem; width: 20rem" data-testid="frame">
	<button type="button" onclick={() => (open = true)}>Open filters</button>
	<Sheet label="Filters" bind:open {fixed} {full} class={className} {style} data-extra="yes">
		<button type="button">Apply</button>
		{#if tall}<div style="height: 3000px">Long content</div>{/if}
	</Sheet>
</div>
<p data-testid="open">{open}</p>
