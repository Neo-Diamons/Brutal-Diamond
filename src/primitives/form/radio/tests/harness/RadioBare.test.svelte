<script lang="ts">
	import RadioRoot from '#lib/primitives/form/radio/RadioRoot.svelte';
	import RadioItem from '#lib/primitives/form/radio/RadioItem.svelte';

	let { value = $bindable() }: { value?: string } = $props();
</script>

<RadioRoot label="Size" bind:value>
	<RadioItem value="s" aria-label="Small" />
	<RadioItem value="l" aria-label="Large" />
</RadioRoot>
<p>size: {value ?? 'none'}</p>
