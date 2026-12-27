<script lang="ts">
	import { Radio } from '#lib/primitives/form/radio';
	import RadioRoot from '#lib/primitives/form/radio/RadioRoot.svelte';

	import type { ComponentProps } from 'svelte';

	let args: ComponentProps<typeof RadioRoot> = $props();
</script>

<Radio.Root {...args}>
	<Radio.Item value="free" label="Free" />
	<Radio.Item value="pro" label="Pro" />
	<Radio.Item value="team" label="Team" disabled />
</Radio.Root>
