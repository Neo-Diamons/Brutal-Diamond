<script lang="ts">
	import { floating } from '#lib/utils/overlay/floating.svelte';

	let {
		open = $bindable(false),
		exitScale,
		beside = false,
		onchange
	}: {
		open?: boolean;
		exitScale?: number;
		beside?: boolean;
		onchange?: (open: boolean, panel: HTMLElement) => void;
	} = $props();

	let anchor = $state<HTMLElement>();
</script>

<button
	type="button"
	bind:this={anchor}
	style={beside
		? 'position: fixed; inset: 40px auto auto 40px; width: 80px; height: 30px'
		: undefined}
	onclick={() => (open = !open)}
>
	Toggle
</button>
<div
	{@attach floating({
		open: () => open,
		exitScale,
		anchor: beside ? () => anchor : undefined,
		onchange
	})}
	popover="manual"
	style={beside
		? 'position: fixed; inset: 40px auto auto 140px; width: 80px; height: 30px; margin: 0; padding: 0; border: 0; box-sizing: border-box'
		: undefined}
	data-testid="panel"
>
	Panel body
</div>
