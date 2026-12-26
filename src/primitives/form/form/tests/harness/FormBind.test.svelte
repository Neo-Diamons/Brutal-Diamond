<script lang="ts">
	import Button from '#lib/primitives/button/Button.svelte';
	import Form from '#lib/primitives/form/form/Form.svelte';

	let submitted = $state(false);
</script>

<Form bind:submitted onsubmit={(event) => event.preventDefault()}>
	<p>{submitted ? 'Parent sees submitted' : 'Parent sees pristine'}</p>
	<Button type="submit">Send</Button>
	<Button type="button" onclick={() => (submitted = false)}>Forget</Button>
</Form>
