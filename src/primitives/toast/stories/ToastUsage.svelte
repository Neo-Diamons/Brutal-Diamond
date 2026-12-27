<script lang="ts">
	import type { ComponentProps } from 'svelte';
	import Toast from '#lib/primitives/toast/Toast.svelte';

	let args: ComponentProps<typeof Toast> = $props();
</script>

<div class="frozen"><Toast {...args}>Changes saved</Toast></div>

<style>
	.frozen :global(.timer) {
		animation-play-state: paused;
	}
</style>
