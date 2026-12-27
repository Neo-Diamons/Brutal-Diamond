<script lang="ts">
	import Dialog from '#lib/primitives/dialog/Dialog.svelte';

	import Button from '#lib/primitives/button/Button.svelte';
	import { Card } from '#lib/primitives/card';
	import H3 from '#lib/primitives/typography/h3/H3.svelte';
	import P from '#lib/primitives/typography/p/P.svelte';
</script>

<Dialog labelledby="dialog-greeting">
	{#snippet trigger({ open })}
		<Button onclick={open}>Open dialog</Button>
	{/snippet}
	<Card.Root>
		<Card.Header><H3 id="dialog-greeting">Hello</H3></Card.Header>
		<Card.Content><P>Press Escape or click the backdrop to dismiss.</P></Card.Content>
	</Card.Root>
</Dialog>
