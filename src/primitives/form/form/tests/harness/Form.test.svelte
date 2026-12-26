<script lang="ts">
	import Button from '#lib/primitives/button/Button.svelte';
	import Form, { type FormProps } from '#lib/primitives/form/form/Form.svelte';

	let { submitted = $bindable(false), ...props }: Omit<FormProps, 'children'> = $props();
</script>

<Form bind:submitted {...props}>
	{#snippet children(state)}
		<p>{state.submitted ? 'Submitted' : 'Pristine'}</p>
		<Button type="submit">Send</Button>
		<Button type="reset">Clear</Button>
	{/snippet}
</Form>
