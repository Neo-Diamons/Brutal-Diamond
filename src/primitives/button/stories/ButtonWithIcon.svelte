<script lang="ts">
	import type { ComponentProps } from 'svelte';
	import Button from '#lib/primitives/button/Button.svelte';
	import ListIcon from 'phosphor-svelte/lib/ListIcon';

	let args: ComponentProps<typeof Button> = $props();
</script>

<Button {...args}><ListIcon weight="bold" aria-hidden="true" />Menu</Button>
