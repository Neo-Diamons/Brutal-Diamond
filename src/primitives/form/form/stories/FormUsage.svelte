<script lang="ts">
	import Form from '#lib/primitives/form/form/Form.svelte';

	import Button from '#lib/primitives/button/Button.svelte';
	import Input from '#lib/primitives/form/input/Input.svelte';

	import type { ComponentProps } from 'svelte';

	let { onsubmit }: ComponentProps<typeof Form> = $props();
</script>

<div style="width: 20rem">
	<Form aria-label="Subscribe" onsubmit={(event) => (event.preventDefault(), onsubmit?.(event))}>
		<Input label="Email" type="email" name="email" />
		<Button type="submit">Subscribe</Button>
	</Form>
</div>
