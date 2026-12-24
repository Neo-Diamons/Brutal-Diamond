<script lang="ts" module>
	import type { Snippet } from 'svelte';

	/** Width of a dialog: a fixed step, or `'full'` to fill the viewport minus a margin. */
	export type DialogSize = 'sm' | 'md' | 'lg' | 'full';

	/**
	 * Props of `Dialog`, a modal closed by Escape or a click on its backdrop.
	 *
	 * The dialog itself is transparent and draws no background or border, so its content decides
	 * how it looks: an image preview can sit directly in it, or `Card` can provide a ready-made
	 * surface.
	 *
	 * @example
	 * ```svelte
	 * <script lang="ts">
	 * 	import { Button, Card, Dialog, H2, Input } from 'brutal-diamond';
	 *
	 * 	let open = $state(false);
	 * <\/script>
	 *
	 * <Dialog labelledby="profile-title" size="lg" bind:open>
	 * 	{#snippet trigger({ open: show })}
	 * 		<Button onclick={show}>Edit profile</Button>
	 * 	{/snippet}
	 * 	<Card.Root>
	 * 		<Card.Header><H2 id="profile-title">Edit profile</H2></Card.Header>
	 * 		<Card.Content><Input label="Name" /></Card.Content>
	 * 		<Card.Footer>
	 * 			<Button onclick={() => (open = false)}>Done</Button>
	 * 		</Card.Footer>
	 * 	</Card.Root>
	 * </Dialog>
	 * ```
	 */
	export type DialogProps = {
		/** Whether the dialog is shown. Bindable. Defaults to `false`. */
		open?: boolean;
		/** Width of the dialog. Defaults to the width of its content. */
		size?: DialogSize;
		/** Renders the element that opens the dialog; receives an `open` function to call. */
		trigger?: Snippet<[{ open: () => void }]>;
		/** Content of the dialog, only rendered while it is open or fading out. */
		children?: Snippet;
		/** Accessible name of the dialog, for when it has no visible heading. */
		label?: string;
		/** Id of the element that names the dialog, usually its heading. Wins over `label`. */
		labelledby?: string;
		/** Called after the dialog has closed. */
		onclose?: () => void;
	};
</script>

<script lang="ts">
	import { isDev } from '#lib/primitives/utils/dev';

	let {
		open = $bindable(false),
		size,
		trigger,
		label,
		labelledby,
		children,
		onclose
	}: DialogProps = $props();

	$effect(() => {
		if (isDev() && !label && !labelledby) {
			console.warn('Dialog: set `label` or `labelledby` so the dialog has an accessible name.');
		}
	});

	/** Browsers with `closedby` close the dialog on a backdrop click by themselves. */
	const closesItself =
		typeof HTMLDialogElement !== 'undefined' && 'closedBy' in HTMLDialogElement.prototype;

	/**
	 * Keeps the native dialog in step with `open`.
	 *
	 * @param dialog - The `<dialog>` element to synchronise.
	 */
	function syncOpen(dialog: HTMLDialogElement): void {
		$effect(() => {
			if (open && dialog.hasAttribute('data-closing')) dialog.removeAttribute('data-closing');
			else if (open && !dialog.open) dialog.showModal();
			else if (!open && dialog.open) closeAfterExit(dialog);
		});
	}

	let mounted = $state(false);

	$effect(() => {
		if (open) mounted = true;
	});

	/**
	 * Lists the CSS transitions still running on the dialog and its backdrop. Looping animations
	 * inside the content are ignored, so they cannot hold the dialog open.
	 *
	 * @param dialog - The `<dialog>` element to inspect.
	 */
	function runningTransitions(dialog: HTMLDialogElement): CSSTransition[] {
		const animations = dialog.getAnimations({ subtree: true });
		return animations.filter((animation) => animation instanceof CSSTransition);
	}

	/**
	 * Plays the exit while the dialog is still open and modal, then closes it. Going through the
	 * `data-closing` state keeps the box and its backdrop on screen in every browser.
	 *
	 * @param dialog - The `<dialog>` element to close.
	 */
	async function closeAfterExit(dialog: HTMLDialogElement): Promise<void> {
		dialog.setAttribute('data-closing', '');

		let transitions = runningTransitions(dialog);
		while (transitions.length > 0) {
			const settled = transitions.map((transition) => transition.finished.catch(() => {}));
			await Promise.all(settled);
			transitions = runningTransitions(dialog);
		}

		const reopened = open || !dialog.hasAttribute('data-closing');
		if (reopened) return;

		dialog.close();
		mounted = false;
	}

	/**
	 * Routes Escape and backdrop dismissal through `open`, so they play the exit too.
	 *
	 * @param event - Cancel event received by the `<dialog>` element.
	 */
	function dismissThroughOpen(event: Event): void {
		event.preventDefault();
		open = false;
	}

	/** Whether the current press began on the dialog element itself, not on its content. */
	let pressStartedOnBackdrop = false;

	/**
	 * Remembers where a press began, so a drag from the content to the backdrop doesn't close.
	 *
	 * @param event - Pointer event received by the `<dialog>` element.
	 */
	function trackPress(event: PointerEvent): void {
		pressStartedOnBackdrop = event.target === event.currentTarget;
	}

	/**
	 * Fallback for browsers without `closedby`: closes the dialog when a click lands on its
	 * backdrop, outside the dialog box.
	 *
	 * @param event - Click event received by the `<dialog>` element.
	 */
	function closeOnBackdropClick(event: MouseEvent): void {
		const dialog = event.currentTarget as HTMLDialogElement;
		const pressedOnBackdrop = pressStartedOnBackdrop;
		pressStartedOnBackdrop = false;

		if (event.target !== dialog || !pressedOnBackdrop) return;

		const rect = dialog.getBoundingClientRect();
		const inside =
			event.clientX >= rect.left &&
			event.clientX <= rect.right &&
			event.clientY >= rect.top &&
			event.clientY <= rect.bottom;
		if (!inside) open = false;
	}
</script>

{@render trigger?.({ open: () => (open = true) })}

<dialog
	{@attach syncOpen}
	closedby="any"
	aria-label={labelledby ? undefined : label}
	aria-labelledby={labelledby}
	data-size={size}
	onpointerdown={closesItself ? undefined : trackPress}
	onclick={closesItself ? undefined : closeOnBackdropClick}
	oncancel={dismissThroughOpen}
	onclose={(event) => {
		event.currentTarget.removeAttribute('data-closing');
		open = false;
		mounted = false;
		onclose?.();
	}}
>
	{#if open || mounted}
		{@render children?.()}
	{/if}
</dialog>

<style>
	@layer bd.components {
		dialog {
			padding: 0;
			border: none;
			background: transparent;
			max-width: max-content;
			overflow: visible;

			opacity: 0;
			transform: translateY(var(--space-6)) scale(0.96);
			transition:
				opacity var(--duration-overlay) ease,
				transform var(--duration-overlay) var(--ease-pop);
		}

		dialog[data-size] {
			inline-size: var(--dialog-width);
			max-inline-size: none;
		}

		dialog[data-size='sm'] {
			--dialog-width: var(--dialog-width-sm);
		}

		dialog[data-size='md'] {
			--dialog-width: var(--dialog-width-md);
		}

		dialog[data-size='lg'] {
			--dialog-width: var(--dialog-width-lg);
		}

		dialog[data-size='full'] {
			--dialog-width: var(--dialog-width-full);
		}

		dialog[open]:not([data-closing]) {
			opacity: 1;
			transform: none;

			@starting-style {
				opacity: 0;
				transform: translateY(var(--space-6)) scale(0.96);
			}
		}

		dialog::backdrop {
			background-color: var(--bg-overlay);
			backdrop-filter: blur(var(--blur-overlay));

			opacity: 0;
			transition: opacity var(--duration-overlay) ease;
		}

		dialog[open]:not([data-closing])::backdrop {
			opacity: 1;

			@starting-style {
				opacity: 0;
			}
		}
	}
</style>
