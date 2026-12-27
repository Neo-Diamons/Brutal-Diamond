<script lang="ts">
	import InputFile from '#lib/primitives/form/input-file/InputFile.svelte';

	import Button from '#lib/primitives/button/Button.svelte';
	import Input from '#lib/primitives/form/input/Input.svelte';
	import { Card } from '#lib/primitives/card';
	import { H3 } from '#lib/primitives/typography';
</script>

<div style="display: flex; flex-direction: column; gap: var(--gap-md); width: min(28rem, 90vw)">
	<Card.Root>
		<Card.Header>
			<H3>Report a bug</H3>
		</Card.Header>
		<Card.Content>
			<div class="stack">
				<Input id="bug-title" label="Title" placeholder="Checkout button does nothing" />
				<InputFile
					id="bug-files"
					label="Screenshots and logs"
					multiple
					maxFiles={3}
					maxSize={5 * 1024 * 1024}
					accept="image/*,.log,.txt"
				/>
			</div>
		</Card.Content>
		<Card.Footer>
			<Button>Send report</Button>
		</Card.Footer>
	</Card.Root>
</div>

<style>
	.stack {
		display: flex;
		flex-direction: column;
		gap: var(--gap-md);
	}
</style>
