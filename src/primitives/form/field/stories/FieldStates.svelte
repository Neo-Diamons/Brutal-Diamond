<script lang="ts">
	import Field from '#lib/primitives/form/field/Field.svelte';

	import Input from '#lib/primitives/form/input/Input.svelte';
</script>

<div style="display: flex; flex-direction: column; gap: var(--form-gap); width: 22rem">
	<Field label="Described" description="We never share it.">
		{#snippet children(control)}
			<Input type="email" placeholder="you@example.com" {...control} />
		{/snippet}
	</Field>
	<Field label="Failed" error="Enter a valid email." required>
		{#snippet children(control)}
			<Input type="email" placeholder="you@example.com" {...control} />
		{/snippet}
	</Field>
	<Field label="Both" description="We never share it." keepDescription error="Enter a valid email.">
		{#snippet children(control)}
			<Input type="email" placeholder="you@example.com" {...control} />
		{/snippet}
	</Field>
</div>
