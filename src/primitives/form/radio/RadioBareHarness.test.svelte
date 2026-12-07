<script lang="ts">
	import RadioRoot from './RadioRoot.svelte';
	import RadioItem from './RadioItem.svelte';

	let { value = $bindable() }: { value?: string } = $props();
</script>

<RadioRoot label="Size" bind:value>
	<RadioItem value="s" aria-label="Small" />
	<RadioItem value="l" aria-label="Large" />
</RadioRoot>
<p>size: {value ?? 'none'}</p>
