<script lang="ts">
	import type { ComponentProps } from 'svelte';
	import { Select } from '#lib/primitives/form/select';
	import SelectRoot from '#lib/primitives/form/select/SelectRoot.svelte';

	let args: ComponentProps<typeof SelectRoot> = $props();
</script>

<div style="width: 20rem">
	<Select.Root {...args} />
</div>
