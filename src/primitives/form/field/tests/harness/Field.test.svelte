<script lang="ts">
	import Input from '#lib/primitives/form/input/Input.svelte';
	import Field, { type FieldProps } from '#lib/primitives/form/field/Field.svelte';

	let props: Omit<FieldProps, 'children'> = $props();
</script>

<Field {...props}>
	{#snippet children(control)}
		<Input {...control} />
	{/snippet}
</Field>
