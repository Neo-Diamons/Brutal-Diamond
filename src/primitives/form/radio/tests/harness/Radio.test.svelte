<script lang="ts">
	import RadioRoot from '#lib/primitives/form/radio/RadioRoot.svelte';
	import RadioItem from '#lib/primitives/form/radio/RadioItem.svelte';

	let {
		value = $bindable('free'),
		onchange,
		...rest
	}: {
		value?: string;
		onchange?: (value: string) => void;
		label?: string;
		name?: string;
		required?: boolean;
		disabled?: boolean;
	} = $props();
</script>

<RadioRoot label="Plan" bind:value {onchange} {...rest}>
	<RadioItem value="free" label="Free" />
	<RadioItem value="pro" label="Pro" />
	<RadioItem value="team" label="Team" disabled />
</RadioRoot>
<p>plan: {value}</p>
