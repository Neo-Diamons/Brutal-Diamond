<script lang="ts">
	import type { ComponentProps } from 'svelte';
	import Progress from '#lib/primitives/progress/Progress.svelte';

	let args: ComponentProps<typeof Progress> = $props();
</script>

<div style="width: 20rem"><Progress {...args} /></div>
