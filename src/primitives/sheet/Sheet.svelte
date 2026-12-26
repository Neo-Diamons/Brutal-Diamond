<script lang="ts" module>
	import type { SheetMessages } from '#lib/utils/i18n/messages.svelte';
	import type { Snippet } from 'svelte';
	import type { HTMLAttributes } from 'svelte/elements';

	/**
	 * Props of `Sheet`, a panel that slides up from the bottom edge over a scrim. A tap on the scrim
	 * or Escape closes it. It fills the nearest positioned ancestor, or the viewport with `fixed`; in a grid, it fills the first row.
	 * Also accepts any `<div>` attribute, which lands on the panel.
	 *
	 * @example
	 * ```svelte
	 * <script lang="ts">
	 * 	import { Button, P, Sheet } from 'brutal-diamond';
	 *
	 * 	let open = $state(false);
	 * <\/script>
	 *
	 * <Button onclick={() => (open = true)}>Filters</Button>
	 * <Sheet label="Filters" bind:open fixed>
	 * 	<P>Only show failed steps.</P>
	 * </Sheet>
	 * ```
	 */
	export type SheetProps = Omit<HTMLAttributes<HTMLDivElement>, 'aria-label'> & {
		/** Accessible name of the sheet. */
		label: string;
		/** Whether the sheet is expanded. Bindable. Defaults to `false`. */
		open?: boolean;
		/** Covers the viewport instead of the nearest positioned ancestor. Defaults to `false`. */
		fixed?: boolean;
		/** Opens at the full height of the sheet instead of fitting its content. Defaults to `false`. */
		full?: boolean;
		/** Texts of the component, to translate or reword. */
		messages?: Partial<SheetMessages>;
		/** Content of the sheet. */
		children?: Snippet;
	};
</script>

<script lang="ts">
	import { resolveMessages } from '#lib/utils/i18n/messages.svelte';
	let {
		label,
		open = $bindable(false),
		fixed = false,
		full = false,
		messages,
		class: className,
		children,
		...rest
	}: SheetProps = $props();

	const text = $derived(
		resolveMessages<SheetMessages>('sheet', { close: (name) => `Close ${name}` }, messages)
	);

	let panel: HTMLDivElement | undefined = $state();
	let wasOpen = open;
	let opener: HTMLElement | null = null;

	$effect(() => {
		const opening = open && !wasOpen;
		const closing = !open && wasOpen;
		wasOpen = open;

		if (closing) {
			restoreFocus();
			return;
		}
		if (!opening) return;

		opener = document.activeElement instanceof HTMLElement ? document.activeElement : null;
		const frame = requestAnimationFrame(() => panel?.focus());
		return () => cancelAnimationFrame(frame);
	});

	function restoreFocus(): void {
		const target = opener;
		opener = null;
		const active = document.activeElement;
		const lost = !active || active === document.body || panel?.contains(active);
		if (!target || !target.isConnected || panel?.contains(target) || !lost) return;

		target.focus();
	}

	function handleKeydown(event: KeyboardEvent): void {
		if (event.key !== 'Escape' || !open || event.defaultPrevented) return;

		open = false;
	}
</script>

<svelte:window onkeydown={handleKeydown} />

<div class={['sheet', { fixed, full }]} data-state={open ? 'open' : 'closed'}>
	{#if open}
		<button
			type="button"
			class="scrim"
			tabindex="-1"
			aria-label={text.close(label)}
			onclick={() => (open = false)}
		></button>
	{/if}
	<div
		tabindex="-1"
		{...rest}
		bind:this={panel}
		role="dialog"
		aria-label={label}
		class={['panel', className]}
		inert={!open}
	>
		{@render children?.()}
	</div>
</div>

<style>
	@layer bd.components {
		.sheet {
			position: absolute;
			inset: 0;
			grid-area: 1 / 1 / 2 / -1;
			z-index: var(--sheet-z-index);
			display: flex;
			flex-direction: column;
			justify-content: flex-end;
			overflow: clip;
			pointer-events: none;
		}

		.sheet.fixed {
			position: fixed;
		}

		.sheet.full .panel {
			block-size: 100%;
			max-block-size: 100%;
		}

		.scrim {
			position: absolute;
			inset: 0;
			padding: 0;
			background: var(--sheet-scrim-bg);
			border: none;
			border-radius: 0;
			cursor: pointer;
			pointer-events: auto;
		}

		.panel {
			position: relative;
			box-sizing: border-box;
			inline-size: 100%;
			block-size: var(--sheet-height);
			max-block-size: var(--sheet-max-height);
			overflow-y: auto;
			background: var(--sheet-bg);
			color: var(--sheet-fg);
			border-block-start: var(--sheet-border);
			border-start-start-radius: var(--sheet-radius, var(--radius));
			border-start-end-radius: var(--sheet-radius, var(--radius));
			box-shadow: var(--sheet-shadow);
			outline: var(--outline-hidden);
			transform: translateY(0);
			transition:
				transform var(--motion-slide),
				visibility var(--sheet-visibility-duration);
			pointer-events: auto;
		}

		.panel[inert] {
			transition:
				transform var(--motion-slide),
				visibility var(--motion-slide);
			visibility: hidden;
			border-block-start-width: 0;
			box-shadow: none;
			transform: translateY(100%);
		}
	}
</style>
