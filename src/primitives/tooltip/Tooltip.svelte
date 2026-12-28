<script lang="ts" module>
	import type { Snippet } from 'svelte';
	import type { HTMLAttributes } from 'svelte/elements';

	/** Side of the trigger where a tooltip appears. */
	export type TooltipPlacement = 'top' | 'bottom' | 'left' | 'right';

	/**
	 * Props of `Tooltip`, a small floating panel shown while its trigger is hovered or focused. The
	 * panel is a plain frame: what goes inside is up to you. `class` and any other `<span>` attribute
	 * go on the element wrapping the trigger.
	 *
	 * @example
	 * ```svelte
	 * <script lang="ts">
	 * 	import { Link, P, Tooltip } from 'brutal-diamond';
	 * <\/script>
	 *
	 * <P>
	 * 	Built with
	 * 	<Tooltip placement="bottom" delay={300}>
	 * 		{#snippet trigger({ describedby })}
	 * 			<Link href="https://svelte.dev" aria-describedby={describedby}>Svelte</Link>
	 * 		{/snippet}
	 * 		<strong>Svelte</strong>: a compiler-based framework for building user interfaces.
	 * 	</Tooltip>
	 * 	and a handful of CSS variables.
	 * </P>
	 * ```
	 */
	export type TooltipProps = Omit<HTMLAttributes<HTMLSpanElement>, 'children'> & {
		/** Side of the trigger where the tooltip appears. Defaults to `'top'`. */
		placement?: TooltipPlacement;
		/** Milliseconds the pointer must rest on the trigger before the tooltip shows. Defaults to `0`. */
		delay?: number;
		/** Renders the trigger; receives the `describedby` id to set as `aria-describedby` on it. */
		trigger: Snippet<[{ describedby: string }]>;
		/** Content of the tooltip. */
		children?: Snippet;
	};
</script>

<script lang="ts">
	import { floating } from '#lib/utils/overlay/floating.svelte';

	let {
		placement = 'top',
		delay = 0,
		class: className,
		trigger,
		children,
		...rest
	}: TooltipProps = $props();

	const uid = $props.id();
	const tooltipId = `bd-tooltip-${uid}`;
	const anchorName = `--bd-tooltip-${uid}`;

	let shown = $state(false);

	let timer: ReturnType<typeof setTimeout> | undefined;

	function show(): void {
		clearTimeout(timer);
		shown = true;
	}

	function showAfterDelay(): void {
		clearTimeout(timer);
		timer = setTimeout(show, delay);
	}

	function hide(): void {
		clearTimeout(timer);
		shown = false;
	}

	function hideOnEscape(event: KeyboardEvent): void {
		if (event.key === 'Escape') hide();
	}
</script>

<span
	{...rest}
	class={['anchor', className]}
	style:anchor-name={anchorName}
	role="presentation"
	onmouseenter={showAfterDelay}
	onmouseleave={hide}
	onfocusin={show}
	onfocusout={hide}
	onkeydown={hideOnEscape}
>
	{@render trigger({ describedby: tooltipId })}
	<span
		{@attach floating({ open: () => shown, exitScale: 0.92 })}
		id={tooltipId}
		data-part="tooltip"
		class={['tip', placement]}
		style:position-anchor={anchorName}
		role="tooltip"
		popover="manual"
	>
		{@render children?.()}
	</span>
</span>

<style>
	@layer bd.components {
		.anchor {
			display: inline;
		}

		.tip {
			inset: auto;
			margin: 0;
			width: max-content;
			max-width: var(--tooltip-max-width);
			text-align: start;
			overflow: visible;
			padding: var(--tooltip-padding, var(--padding-badge));
			background-color: var(--tooltip-bg);
			color: var(--tooltip-fg);
			border: var(--tooltip-border, var(--border-thin));
			border-radius: var(--tooltip-radius, var(--radius));
			box-shadow: var(--tooltip-shadow, var(--shadow-flat));
			font: var(--font-weight-medium) var(--tooltip-font-size, var(--font-size-sm)) /
				var(--line-height-body) var(--font-family);
			pointer-events: none;
			transform-origin: var(--bd-tip-origin, bottom center);
		}

		.tip:popover-open {
			transition:
				opacity var(--duration-overlay) ease,
				transform var(--duration-overlay) var(--ease-pop);

			@starting-style {
				opacity: 0;
				transform: scale(0.92);
			}
		}

		.top {
			--bd-tip-origin: bottom center;
			position-area: top;
			margin-block-end: calc(var(--gap-xs) + var(--shadow-offset) * 2);
			position-try-fallbacks: flip-block;
		}

		.bottom {
			--bd-tip-origin: top center;
			position-area: bottom;
			margin-block-start: calc(var(--gap-xs) + var(--shadow-offset) * 2);
			position-try-fallbacks: flip-block;
		}

		.left {
			--bd-tip-origin: center right;
			position-area: left;
			margin-inline-end: calc(var(--gap-xs) + var(--shadow-offset) * 2);
			position-try-fallbacks: flip-inline;
		}

		.right {
			--bd-tip-origin: center left;
			position-area: right;
			margin-inline-start: calc(var(--gap-xs) + var(--shadow-offset) * 2);
			position-try-fallbacks: flip-inline;
		}
	}
</style>
