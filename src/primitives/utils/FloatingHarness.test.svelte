<script lang="ts">
	import { floating } from './floating.svelte';

	let {
		open = $bindable(false),
		exitScale,
		onchange
	}: {
		open?: boolean;
		exitScale?: number;
		onchange?: (open: boolean, panel: HTMLElement) => void;
	} = $props();
</script>

<button type="button" onclick={() => (open = !open)}>Toggle</button>
<div
	{@attach floating({ open: () => open, exitScale, onchange })}
	popover="manual"
	data-testid="panel"
>
	Panel body
</div>
