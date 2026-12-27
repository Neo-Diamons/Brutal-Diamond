<script lang="ts">
	import Dialog from '#lib/primitives/dialog/Dialog.svelte';

	import Button from '#lib/primitives/button/Button.svelte';
	import { Card } from '#lib/primitives/card';
	import H3 from '#lib/primitives/typography/h3/H3.svelte';
	import P from '#lib/primitives/typography/p/P.svelte';
</script>

<div style="display: flex; align-items: center; gap: var(--gap-md)">
	{#each ['sm', 'md', 'lg', 'full'] as const as size (size)}
		<Dialog labelledby="dialog-size-{size}" {size}>
			{#snippet trigger({ open })}
				<Button onclick={open}>{size}</Button>
			{/snippet}
			<Card.Root>
				<Card.Header><H3 id="dialog-size-{size}">Size {size}</H3></Card.Header>
				<Card.Content>
					<P>The dialog takes the {size} width, whatever its content.</P>
				</Card.Content>
			</Card.Root>
		</Dialog>
	{/each}
</div>
