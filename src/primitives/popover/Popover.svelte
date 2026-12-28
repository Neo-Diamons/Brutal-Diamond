<script lang="ts" module>
	import type { Snippet } from 'svelte';

	/**
	 * Side of the trigger where a popover appears, optionally aligned to one edge: `-start` lines it
	 * up with the start edge of the trigger, `-end` with the end edge, and none centres it.
	 */
	export type PopoverPlacement =
		| 'top'
		| 'bottom'
		| 'left'
		| 'right'
		| 'top-start'
		| 'top-end'
		| 'bottom-start'
		| 'bottom-end'
		| 'left-start'
		| 'left-end'
		| 'right-start'
		| 'right-end';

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
		/** Side and alignment of the popover relative to its trigger. Defaults to `'bottom'`. */
		placement?: PopoverPlacement;
		/** Renders the element that toggles the popover; spread the received props on it. */
		trigger: Snippet<[PopoverTriggerProps]>;
		/** Content of the popover, only rendered while it is open or fading out. */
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
	import { isDev } from '#lib/utils/dev';
	import { floating } from '#lib/utils/overlay/floating.svelte';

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
	 * Anchors the popover to the trigger element itself, so margins on the trigger do not count
	 * as part of the element the popover aligns to.
	 *
	 * @param wrapper - Element that holds the rendered trigger.
	 */
	function anchorToTrigger(wrapper: HTMLElement): void {
		$effect(() => {
			const element = wrapper.firstElementChild as HTMLElement | null;
			element?.style.setProperty('anchor-name', anchorName);
		});
	}

	let wrapper: HTMLElement | undefined;
	let rendered = $state(open);

	$effect.pre(() => {
		if (open) rendered = true;
	});

	function syncState(isOpen: boolean): void {
		const wasOpen = open;
		open = isOpen;
		if (!isOpen) rendered = false;
		if (wasOpen && !open) onclose?.();
	}
</script>

<span bind:this={wrapper} {@attach anchorToTrigger} class="anchor">
	{@render trigger({ popovertarget: popoverId, 'aria-expanded': open })}
</span>

<div
	{@attach floating({
		open: () => open,
		anchor: () => wrapper?.firstElementChild as HTMLElement | null,
		onchange: syncState
	})}
	id={popoverId}
	data-part="popover"
	class={['panel', placement]}
	style:position-anchor={anchorName}
	role="dialog"
	aria-label={labelledby ? undefined : label}
	aria-labelledby={labelledby}
	popover="auto"
>
	{#if rendered}
		{@render children?.()}
	{/if}
</div>

<style>
	@layer bd.components {
		.anchor {
			display: contents;
		}

		.panel {
			inset: auto;
			margin: 0;
			width: max-content;
			min-width: var(--width-card-min);
			max-width: min(var(--width-dialog), 90vw);
			overflow: visible;
			padding: var(--popover-padding);
			flex-direction: column;
			gap: var(--gap-sm);
			background-color: var(--popover-bg);
			color: var(--popover-fg);
			border: var(--border-thick);
			border-radius: var(--popover-radius, var(--radius));
			box-shadow: var(--popover-shadow);
			transform-origin: var(--bd-panel-origin);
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

		@position-try --popover-right-start {
			position-area: right span-bottom;
			margin-inline: calc(var(--gap-md) + var(--shadow-offset)) 0;
		}

		@position-try --popover-right-end {
			position-area: right span-top;
			margin-inline: calc(var(--gap-md) + var(--shadow-offset)) 0;
		}

		@position-try --popover-left-start {
			position-area: left span-bottom;
			margin-inline: 0 calc(var(--gap-md) + var(--shadow-offset));
		}

		@position-try --popover-left-end {
			position-area: left span-top;
			margin-inline: 0 calc(var(--gap-md) + var(--shadow-offset));
		}

		.top {
			--bd-panel-origin: bottom center;
			position-area: top;
			margin-block-end: calc(var(--gap-md) + var(--shadow-offset));
			position-try-fallbacks: flip-block;
		}

		.bottom {
			--bd-panel-origin: top center;
			position-area: bottom;
			margin-block-start: calc(var(--gap-md) + var(--shadow-offset));
			position-try-fallbacks: flip-block;
		}

		.left {
			--bd-panel-origin: center right;
			position-area: left;
			margin-inline-end: calc(var(--gap-md) + var(--shadow-offset));
			position-try-fallbacks: flip-inline;
		}

		.right {
			--bd-panel-origin: center left;
			position-area: right;
			margin-inline-start: calc(var(--gap-md) + var(--shadow-offset));
			position-try-fallbacks: flip-inline;
		}

		.bottom-start {
			--bd-panel-origin: top left;
			position-area: self-block-end span-self-inline-end;
			margin-block-start: calc(var(--gap-md) + var(--shadow-offset));
			position-try-fallbacks: flip-block;
		}

		.bottom-end {
			--bd-panel-origin: top right;
			position-area: self-block-end span-self-inline-start;
			margin-block-start: calc(var(--gap-md) + var(--shadow-offset));
			position-try-fallbacks: flip-block;
		}

		.top-start {
			--bd-panel-origin: bottom left;
			position-area: self-block-start span-self-inline-end;
			margin-block-end: calc(var(--gap-md) + var(--shadow-offset));
			position-try-fallbacks: flip-block;
		}

		.top-end {
			--bd-panel-origin: bottom right;
			position-area: self-block-start span-self-inline-start;
			margin-block-end: calc(var(--gap-md) + var(--shadow-offset));
			position-try-fallbacks: flip-block;
		}

		.bottom-start:dir(rtl) {
			--bd-panel-origin: top right;
		}

		.bottom-end:dir(rtl) {
			--bd-panel-origin: top left;
		}

		.top-start:dir(rtl) {
			--bd-panel-origin: bottom right;
		}

		.top-end:dir(rtl) {
			--bd-panel-origin: bottom left;
		}

		.right-start {
			--bd-panel-origin: left top;
			position-area: right span-bottom;
			margin-inline-start: calc(var(--gap-md) + var(--shadow-offset));
			position-try-fallbacks: --popover-left-start, --popover-right-end, --popover-left-end;
		}

		.right-end {
			--bd-panel-origin: left bottom;
			position-area: right span-top;
			margin-inline-start: calc(var(--gap-md) + var(--shadow-offset));
			position-try-fallbacks: --popover-left-end, --popover-right-start, --popover-left-start;
		}

		.left-start {
			--bd-panel-origin: right top;
			position-area: left span-bottom;
			margin-inline-end: calc(var(--gap-md) + var(--shadow-offset));
			position-try-fallbacks: --popover-right-start, --popover-left-end, --popover-right-end;
		}

		.left-end {
			--bd-panel-origin: right bottom;
			position-area: left span-top;
			margin-inline-end: calc(var(--gap-md) + var(--shadow-offset));
			position-try-fallbacks: --popover-right-end, --popover-left-start, --popover-right-start;
		}
	}
</style>
