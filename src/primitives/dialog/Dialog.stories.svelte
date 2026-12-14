<script module lang="ts">
	import { defineMeta } from '@storybook/addon-svelte-csf';
	import { expect, userEvent, waitFor, within } from 'storybook/test';

	import Button from '#lib/primitives/button/Button.svelte';
	import { Card } from '#lib/primitives/card';
	import H3 from '#lib/primitives/typography/h3/H3.svelte';
	import P from '#lib/primitives/typography/p/P.svelte';
	import Dialog from './Dialog.svelte';

	const { Story } = defineMeta({ title: 'Primitives/Dialog', component: Dialog });
</script>

<Story
	name="Default"
	play={async ({ canvasElement }) => {
		await userEvent.click(within(canvasElement).getByRole('button', { name: 'Open dialog' }));
		await waitFor(() => expect(within(canvasElement).getByRole('dialog')).toBeVisible());
	}}
>
	{#snippet template()}
		<Dialog labelledby="dialog-greeting">
			{#snippet trigger({ open })}
				<Button onclick={open}>Open dialog</Button>
			{/snippet}
			<Card.Root>
				<Card.Header><H3 id="dialog-greeting">Hello</H3></Card.Header>
				<Card.Content><P>Press Escape or click the backdrop to dismiss.</P></Card.Content>
			</Card.Root>
		</Dialog>
	{/snippet}
</Story>
