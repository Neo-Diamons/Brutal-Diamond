<script lang="ts">
	import Popover from '#lib/primitives/popover/Popover.svelte';

	import Button from '#lib/primitives/button/Button.svelte';
	import Checkbox from '#lib/primitives/form/checkbox/Checkbox.svelte';
	import H3 from '#lib/primitives/typography/h3/H3.svelte';

	import type { ComponentProps } from 'svelte';

	let args: ComponentProps<typeof Popover> = $props();

	let open = $state(false);
</script>

<div style="display: flex; justify-content: center">
	<Popover {...args} labelledby="popover-title" bind:open>
		{#snippet trigger(props)}
			<Button variant="outline" {...props}>Filters</Button>
		{/snippet}
		<H3 id="popover-title">Filter results</H3>
		<Checkbox label="In stock only" />
		<Checkbox label="Free shipping" />
		<Button onclick={() => (open = false)}>Apply</Button>
	</Popover>
</div>
