<script lang="ts">
	import Textarea from '#lib/primitives/form/textarea/Textarea.svelte';
	import Field, { type FieldProps } from '#lib/primitives/form/field/Field.svelte';

	let props: Omit<FieldProps, 'children'> = $props();
</script>

<Field {...props}>
	{#snippet children(control)}
		<Textarea {...control} />
	{/snippet}
</Field>
