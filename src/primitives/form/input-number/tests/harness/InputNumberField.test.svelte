<script lang="ts">
	import Field, { type FieldProps } from '#lib/primitives/form/field/Field.svelte';
	import InputNumber from '#lib/primitives/form/input-number/InputNumber.svelte';

	let props: Omit<FieldProps, 'children'> = $props();
	let value = $state<number | null>(null);
</script>

<Field {...props}>
	{#snippet children(control)}
		<InputNumber suffix="€" bind:value {...control} />
	{/snippet}
</Field>
<output>{value}</output>
