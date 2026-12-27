<script lang="ts">
	import Field from '#lib/primitives/form/field/Field.svelte';

	import Input from '#lib/primitives/form/input/Input.svelte';

	import type { ComponentProps } from 'svelte';

	let args: ComponentProps<typeof Field> = $props();

	let email = $state('');

	const emailError = $derived(email && !email.includes('@') ? 'Enter a valid email.' : undefined);
</script>

<Field {...args} error={emailError}>
	{#snippet children(control)}
		<Input type="text" placeholder="you@example.com" bind:value={email} {...control} />
	{/snippet}
</Field>
