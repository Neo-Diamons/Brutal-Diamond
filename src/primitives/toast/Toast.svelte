<script lang="ts" module>
	import type { Snippet } from 'svelte';
	import type { HTMLAttributes } from 'svelte/elements';
	import type { ToastMessages } from '#lib/utils/i18n/messages.svelte';

	/** Visual and semantic flavour of a toast. */
	export type ToastVariant = 'info' | 'error';

	/**
	 * Props of `Toast`, a transient message card. Also accepts any `<div>` attribute.
	 * Use it directly for a custom layout; otherwise push messages with the `toaster`.
	 *
	 * @example
	 * ```svelte
	 * <script lang="ts">
	 * 	import { Toast } from 'brutal-diamond';
	 *
	 * 	let failed = $state(true);
	 * <\/script>
	 *
	 * {#if failed}
	 * 	<Toast variant="error" duration={0} ondismiss={() => (failed = false)}>Sync failed.</Toast>
	 * {/if}
	 * ```
	 */
	export type ToastProps = HTMLAttributes<HTMLDivElement> & {
		/** `'error'` is announced as an alert, `'info'` as a status. Defaults to `'info'`. */
		variant?: ToastVariant;
		/** Milliseconds before `ondismiss` is called; `0` never dismisses. Pauses while hovered or focused, and restarts when changed. `Infinity` and other very long times wait about 24 days, and `NaN` counts as the default. Defaults to `4000`. */
		duration?: number;
		/** Texts of the component, to translate or reword. */
		messages?: Partial<ToastMessages>;
		/** Called when the toast times out or its dismiss button is used. */
		ondismiss?: () => void;
		/** Content of the toast. */
		children?: Snippet;
	};
</script>

<script lang="ts">
	import { resolveMessages } from '#lib/utils/i18n/messages.svelte';
	import { cubicOut } from 'svelte/easing';
	import { fade, fly, type FlyParams } from 'svelte/transition';

	const DEFAULT_DURATION = 4000;
	const LONGEST_TIMER = 2 ** 31 - 1;

	let {
		variant = 'info',
		duration = DEFAULT_DURATION,
		messages,
		ondismiss,
		onmouseenter,
		onmouseleave,
		onfocusin,
		onfocusout,
		class: className,
		children,
		...rest
	}: ToastProps = $props();

	const text = $derived(resolveMessages<ToastMessages>('toast', { dismiss: 'Dismiss' }, messages));

	let hovered = $state(false);
	let focused = $state(false);
	const paused = $derived(hovered || focused);
	const icon = $derived(variant === 'error' ? 'M12 4v11M12 17v3' : 'M12 4v3M12 9v11');

	const delay = $derived(
		Number.isNaN(duration) ? DEFAULT_DURATION : Math.min(duration, LONGEST_TIMER)
	);

	let remaining = 0;
	let lastDuration: number | undefined;

	const reducedMotion = () =>
		typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

	/** Slides the toast in from the inline end. */
	function slideIn(node: Element, params: FlyParams) {
		const towardsEnd = getComputedStyle(node).direction === 'rtl' ? -1 : 1;
		return fly(node, { ...params, x: 64 * towardsEnd });
	}

	$effect(() => {
		if (delay !== lastDuration) {
			lastDuration = delay;
			remaining = delay;
		}
		if (delay <= 0 || paused || remaining <= 0) return;

		const startedAt = Date.now();
		const timer = setTimeout(() => {
			remaining = 0;
			ondismiss?.();
		}, remaining);

		return () => {
			clearTimeout(timer);
			remaining -= Date.now() - startedAt;
		};
	});
</script>

<div
	role={variant === 'error' ? 'alert' : 'status'}
	data-part="toast"
	class={['toast', variant, className]}
	style:--toast-duration={`${duration}ms`}
	in:slideIn|global={reducedMotion() ? { duration: 0 } : { duration: 300, easing: cubicOut }}
	out:fade|global={{ duration: reducedMotion() ? 0 : 150 }}
	{...rest}
	onmouseenter={(event) => {
		hovered = true;
		onmouseenter?.(event);
	}}
	onmouseleave={(event) => {
		hovered = false;
		onmouseleave?.(event);
	}}
	onfocusin={(event) => {
		focused = true;
		onfocusin?.(event);
	}}
	onfocusout={(event) => {
		focused = false;
		onfocusout?.(event);
	}}
>
	<span class="icon" aria-hidden="true">
		<svg viewBox="0 0 24 24">
			<path d={icon} fill="none" stroke="currentColor" stroke-width="3.5" />
		</svg>
	</span>
	<div class="message">{@render children?.()}</div>
	<button type="button" class="dismiss" aria-label={text.dismiss} onclick={() => ondismiss?.()}>
		<svg viewBox="0 0 24 24" aria-hidden="true">
			<path d="M5 5l14 14M19 5L5 19" fill="none" stroke="currentColor" stroke-width="2.5" />
		</svg>
	</button>
	{#if duration > 0}
		{#key duration}
			<span class="timer" aria-hidden="true"></span>
		{/key}
	{/if}
</div>

<style>
	@layer bd.components {
		.toast {
			position: relative;
			display: flex;
			align-items: center;
			gap: var(--gap-md);
			width: max-content;
			max-width: 100%;
			padding: var(--toast-padding);
			box-sizing: border-box;
			overflow: hidden;
			pointer-events: auto;

			--toast-accent: var(--bg-primary);
			background: var(--toast-bg, var(--bg-main));
			--color-ink: var(--color-on-surface);
			--color-ink-inverse: var(--color-on-surface-inverse);
			--color-muted: var(--color-on-surface-muted);
			color: var(--color-ink);

			border: var(--toast-border);
			border-radius: var(--toast-radius, var(--radius));
			box-shadow: var(--toast-shadow, var(--shadow-raised));

			font: var(--font-weight-medium) var(--font-size-md) / var(--line-height-body)
				var(--font-family);
		}

		.error {
			--toast-accent: var(--bg-destructive);
		}

		.icon {
			flex-shrink: 0;
			display: grid;
			place-items: center;
			width: calc(8 * var(--space-unit));
			aspect-ratio: 1 / 1;

			--bd-toast-icon-bg: calc(var(--toast-icon-bg-accent, 0) * 100%);
			--bd-toast-icon-fg: calc(var(--toast-icon-fg-accent, 0) * 100%);
			background: color-mix(in srgb, var(--toast-accent) var(--bd-toast-icon-bg), transparent);
			color: color-mix(
				in srgb,
				var(--toast-accent) var(--bd-toast-icon-fg),
				var(--color-on-primary, var(--color-on-accent))
			);
			border: var(--toast-icon-border-width) solid
				color-mix(in srgb, var(--toast-accent) var(--bd-toast-icon-fg), var(--color-line));
		}

		.icon svg,
		.dismiss svg {
			width: 1em;
			height: 1em;
			max-width: 100%;
			max-height: 100%;
		}

		.message {
			flex: 1;
			min-width: 0;
		}

		.dismiss {
			all: unset;
			flex-shrink: 0;
			display: grid;
			place-items: center;
			width: calc(6 * var(--space-unit));
			aspect-ratio: 1 / 1;
			cursor: pointer;

			&:hover {
				background: var(--button-outline-hover-bg);
			}
			&:focus-visible {
				outline: var(--border-width-sm) solid var(--toast-accent);
			}
		}

		.timer {
			position: absolute;
			inset-inline: 0;
			inset-block-end: 0;
			height: var(--toast-timer-height);
			background: var(--toast-accent);
			transform-origin: left;
			animation: bd-toast-timer var(--toast-duration) linear forwards;
		}

		.toast:dir(rtl) .timer {
			transform-origin: right;
		}

		.toast:is(:hover, :focus-within) .timer {
			animation-play-state: paused;
		}

		@media (prefers-reduced-motion: reduce) {
			.timer {
				display: none;
			}
		}

		@keyframes bd-toast-timer {
			from {
				transform: scaleX(1);
			}
			to {
				transform: scaleX(0);
			}
		}
	}
</style>
