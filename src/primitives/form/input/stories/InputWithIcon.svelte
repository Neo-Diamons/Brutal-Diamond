<script lang="ts">
	import Input from '#lib/primitives/form/input/Input.svelte';

	import type { ComponentProps } from 'svelte';
	import MagnifyingGlassIcon from 'phosphor-svelte/lib/MagnifyingGlassIcon';

	let args: ComponentProps<typeof Input> = $props();
</script>

<Input {...args}>
	{#snippet icon()}
		<MagnifyingGlassIcon weight="bold" />
	{/snippet}
</Input>
