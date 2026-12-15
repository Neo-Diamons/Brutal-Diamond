<script lang="ts" module>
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
		/** Name of the item to delete, used in the default dialog title. */
		itemName: string;
		/** Text of the button that opens the dialog. Defaults to `'Delete'`. */
		triggerLabel?: string;
		/** Title of the dialog. Defaults to `'Delete {itemName}?'` (English; set it when localising). */
		title?: string;
		/** Body text of the dialog. Defaults to a warning that the action cannot be undone. */
		description?: string;
		/** Text of the button that confirms. Defaults to `'Confirm'`. */
		confirmLabel?: string;
		/** Text of the button that cancels. Defaults to `'Cancel'`. */
		cancelLabel?: string;
		/** Gives both dialog buttons an equal share of the row, flush with the card edges. Defaults to `false`. */
		flush?: boolean;
		/** Called when the user confirms; the dialog then closes. */
		onconfirm: () => void;
	};
</script>

<script lang="ts">
	import Button from '#lib/primitives/button/Button.svelte';
	import { Card } from '#lib/primitives/card';
	import Dialog from '#lib/primitives/dialog/Dialog.svelte';
	import { H3, P } from '#lib/primitives/typography';

	let {
		itemName,
		triggerLabel = 'Delete',
		title,
		description = 'Are you absolutely sure? This action cannot be undone.',
		confirmLabel = 'Confirm',
		cancelLabel = 'Cancel',
		flush = false,
		onconfirm
	}: ConfirmationProps = $props();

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
		<Button variant="destructive" onclick={show}>{triggerLabel}</Button>
	{/snippet}
	<div class="confirmation">
		<Card.Root>
			<Card.Header><H3 id={titleId}>{title ?? `Delete ${itemName}?`}</H3></Card.Header>
			<Card.Content><P>{description}</P></Card.Content>
			<Card.Footer {flush}>
				<Button variant="outline" onclick={() => (open = false)}>{cancelLabel}</Button>
				<Button variant="destructive" onclick={confirm}>{confirmLabel}</Button>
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
