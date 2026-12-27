<script lang="ts">
	import Field from '#lib/primitives/form/field/Field.svelte';

	import Input from '#lib/primitives/form/input/Input.svelte';

	import type { ComponentProps } from 'svelte';

	let args: ComponentProps<typeof Field> = $props();
</script>

<Field {...args}>
	{#snippet children(control)}
		<Input type="email" placeholder="you@example.com" aria-label="Email address" {...control} />
	{/snippet}
</Field>
