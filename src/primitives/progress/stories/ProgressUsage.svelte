<script lang="ts">
	import Progress from '#lib/primitives/progress/Progress.svelte';

	import type { ComponentProps } from 'svelte';

	let args: ComponentProps<typeof Progress> = $props();
</script>

<div style="width: 20rem"><Progress {...args} /></div>
