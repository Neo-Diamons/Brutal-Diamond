<script lang="ts" module>
	import type { Snippet } from 'svelte';

	/** Side of the trigger where a popover appears. */
	export type PopoverPlacement = 'top' | 'bottom' | 'left' | 'right';

	/** Attributes to spread on the element that opens a popover. */
	export type PopoverTriggerProps = {
		/** Id of the popover the trigger toggles. */
		popovertarget: string;
		/** Whether the popover is currently shown. */
		'aria-expanded': boolean;
	};

	/**
	 * Props of `Popover`, a non-modal panel anchored to its trigger and closed by Escape or a click
	 * outside it.
	 *
	 * @example
	 * ```svelte
	 * <script lang="ts">
	 * 	import { Button, Checkbox, H3, Popover } from 'brutal-diamond';
	 *
	 * 	let open = $state(false);
	 * <\/script>
	 *
	 * <Popover labelledby="filters-title" bind:open>
	 * 	{#snippet trigger(props)}
	 * 		<Button variant="outline" {...props}>Filters</Button>
	 * 	{/snippet}
	 * 	<H3 id="filters-title">Filter results</H3>
	 * 	<Checkbox label="In stock only" />
	 * 	<Checkbox label="Free shipping" />
	 * 	<Button onclick={() => (open = false)}>Apply</Button>
	 * </Popover>
	 * ```
	 */
	export type PopoverProps = {
		/** Whether the popover is shown. Bindable. Defaults to `false`. */
		open?: boolean;
		/** Side of the trigger where the popover appears. Defaults to `'bottom'`. */
		placement?: PopoverPlacement;
		/** Renders the element that toggles the popover; spread the received props on it. */
		trigger: Snippet<[PopoverTriggerProps]>;
		/** Content of the popover, only rendered while it is open. */
		children?: Snippet;
		/** Accessible name of the popover, for when it has no visible heading. */
		label?: string;
		/** Id of the element that names the popover, usually its heading. Wins over `label`. */
		labelledby?: string;
		/** Called after the popover has closed. */
		onclose?: () => void;
	};
</script>

<script lang="ts">
	import { isDev } from '../utils/dev';
	import { playExit } from '../utils/exit';

	let {
		open = $bindable(false),
		placement = 'bottom',
		trigger,
		children,
		label,
		labelledby,
		onclose
	}: PopoverProps = $props();

	const uid = $props.id();
	const popoverId = `bd-popover-${uid}`;
	const anchorName = `--bd-popover-${uid}`;

	$effect(() => {
		if (isDev() && !label && !labelledby) {
			console.warn('Popover: set `label` or `labelledby` so the popover has an accessible name.');
		}
	});

	/**
	 * Keeps the native popover in step with `open`.
	 *
	 * @param panel - The popover element to synchronise.
	 */
	function syncOpen(panel: HTMLElement): void {
		$effect(() => {
			const isOpen = panel.matches(':popover-open');
			if (open && !isOpen) panel.showPopover();
			else if (!open && isOpen) panel.hidePopover();
		});
	}

	/**
	 * Fades out a copy of the panel as it closes, so the exit shows in every browser.
	 *
	 * @param event - Toggle event received before the panel changes state.
	 */
	function animateExit(event: ToggleEvent): void {
		const isClosing = event.newState === 'closed';
		if (!isClosing) return;

		const panel = event.currentTarget as HTMLElement;
		playExit(panel, { scale: 0.94 });
	}

	function syncState(event: ToggleEvent): void {
		const wasOpen = open;
		open = event.newState === 'open';
		if (wasOpen && !open) onclose?.();
	}
</script>

<span class="anchor" style:anchor-name={anchorName}>
	{@render trigger({ popovertarget: popoverId, 'aria-expanded': open })}
</span>

<div
	{@attach syncOpen}
	id={popoverId}
	class={['panel', placement]}
	style:position-anchor={anchorName}
	role="dialog"
	aria-label={labelledby ? undefined : label}
	aria-labelledby={labelledby}
	popover="auto"
	onbeforetoggle={animateExit}
	ontoggle={syncState}
>
	{#if open}
		{@render children?.()}
	{/if}
</div>

<style>
	@layer bd.components {
		.anchor {
			display: inline-block;
		}

		.panel {
			inset: auto;
			margin: 0;
			width: max-content;
			min-width: var(--width-card-min);
			max-width: min(var(--width-dialog), 90vw);
			overflow: visible;
			padding: var(--padding-card-edge);
			padding-block-end: calc(var(--padding-card-edge) + var(--gap-xs));
			flex-direction: column;
			gap: var(--gap-sm);
			background-color: var(--popover-bg);
			color: var(--popover-fg);
			border: var(--border-thick);
			border-radius: var(--radius-sharp);
			box-shadow: var(--shadow-card);
			transform-origin: var(--panel-origin);
		}

		.panel:popover-open {
			display: flex;
			transition:
				opacity var(--duration-overlay) ease,
				transform var(--duration-overlay) var(--ease-pop);

			@starting-style {
				opacity: 0;
				transform: scale(0.94);
			}
		}

		.panel > :global(*) {
			margin: 0;
		}

		.top {
			--panel-origin: bottom center;
			position-area: top;
			margin-block-end: var(--gap-md);
			position-try-fallbacks: flip-block;
		}

		.bottom {
			--panel-origin: top center;
			position-area: bottom;
			margin-block-start: var(--gap-md);
			position-try-fallbacks: flip-block;
		}

		.left {
			--panel-origin: center right;
			position-area: left;
			margin-inline-end: var(--gap-md);
			position-try-fallbacks: flip-inline;
		}

		.right {
			--panel-origin: center left;
			position-area: right;
			margin-inline-start: var(--gap-md);
			position-try-fallbacks: flip-inline;
		}
	}
</style>
