<script lang="ts" module>
	import type { ConfirmationMessages } from '#lib/utils/i18n/messages.svelte';

	/**
	 * Props of `Confirmation`, a delete button that asks for confirmation in a dialog.
	 *
	 * @example
	 * ```svelte
	 * <script lang="ts">
	 * 	import { Confirmation } from 'brutal-diamond';
	 *
	 * 	function remove(id: number) {
	 * 		console.log('removed', id);
	 * 	}
	 * <\/script>
	 *
	 * <Confirmation itemName="invoice #42" onconfirm={() => remove(42)} />
	 * ```
	 */
	export type ConfirmationProps = {
		/** Name of the item to delete, used in the dialog title. */
		itemName: string;
		/** Texts of the component, to translate or reword. */
		messages?: Partial<ConfirmationMessages>;
		/** Gives both dialog buttons an equal share of the row, flush with the card edges. Defaults to `false`. */
		flush?: boolean;
		/** Called when the user confirms; the dialog then closes. */
		onconfirm: () => void;
	};
</script>

<script lang="ts">
	import { resolveMessages } from '#lib/utils/i18n/messages.svelte';
	import Button from '#lib/primitives/button/Button.svelte';
	import { Card } from '#lib/primitives/card';
	import Dialog from '#lib/primitives/dialog/Dialog.svelte';
	import { H3, P } from '#lib/primitives/typography';

	let { itemName, messages, flush = false, onconfirm }: ConfirmationProps = $props();

	const text = $derived(
		resolveMessages<ConfirmationMessages>(
			'confirmation',
			{
				trigger: 'Delete',
				title: (name) => `Delete ${name}?`,
				description: 'Are you absolutely sure? This action cannot be undone.',
				confirm: 'Confirm',
				cancel: 'Cancel'
			},
			messages
		)
	);

	let open = $state(false);
	const titleId = $props.id();

	/** Closes the dialog and calls `onconfirm` once, even if clicked again during the exit. */
	function confirm(): void {
		if (!open) return;
		open = false;
		onconfirm();
	}
</script>

<Dialog bind:open labelledby={titleId}>
	{#snippet trigger({ open: show })}
		<Button variant="destructive" onclick={show}>{text.trigger}</Button>
	{/snippet}
	<div class="confirmation">
		<Card.Root>
			<Card.Header><H3 id={titleId}>{text.title(itemName)}</H3></Card.Header>
			<Card.Content><P>{text.description}</P></Card.Content>
			<Card.Footer {flush}>
				<Button variant="outline" onclick={() => (open = false)}>
					{text.cancel}
				</Button>
				<Button variant="destructive" onclick={confirm}>{text.confirm}</Button>
			</Card.Footer>
		</Card.Root>
	</div>
</Dialog>

<style>
	@layer bd.components {
		.confirmation {
			width: var(--width-dialog);
		}
	}
</style>
