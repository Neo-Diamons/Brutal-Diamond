<script lang="ts" module>
	import type { Snippet } from 'svelte';
	import type { HTMLAnchorAttributes, HTMLButtonAttributes } from 'svelte/elements';

	/** Visual style of a button. */
	export type ButtonVariant =
		'primary' | 'secondary' | 'outline' | 'destructive' | 'ghost' | 'link';

	/** Size of a button. */
	export type ButtonSize = 'sm' | 'md' | 'lg';

	type CommonProps = {
		/** Visual style. Defaults to `'primary'`. */
		variant?: ButtonVariant;
		/** Size of the button. Defaults to `'md'`. */
		size?: ButtonSize;
		/** Stretches the button to the full width of its container. Defaults to `false`. */
		block?: boolean;
		/** Renders a square button for a single icon. Defaults to `false`. */
		icon?: boolean;
		/**
		 * Content of the button. An `<svg>` placed next to the text is sized by `--button-icon-size`
		 * without making the button taller.
		 */
		children?: Snippet;
	};

	/** Props of a `Button` rendered as a `<button>`. Also accepts any `<button>` attribute. */
	export type ButtonElementProps = CommonProps & HTMLButtonAttributes & { href?: undefined };

	/**
	 * Props of a `Button` rendered as a link. Also accepts any `<a>` attribute.
	 * `disabled` marks the link `aria-disabled`, removes it from the tab order and blocks clicks.
	 */
	export type ButtonLinkProps = CommonProps &
		HTMLAnchorAttributes & {
			/** URL the link points to; its presence turns the button into an `<a>`. */
			href: string;
			/** Disables the link. */
			disabled?: boolean;
		};

	/**
	 * Props of `Button`: a `<button>`, or a link when `href` is set.
	 *
	 * @example
	 * ```svelte
	 * <script lang="ts">
	 * 	import { Button } from 'brutal-diamond';
	 *
	 * 	let on = $state(false);
	 * <\/script>
	 *
	 * <Button onclick={() => console.log('saved')}>Save</Button>
	 * <Button variant="destructive" disabled>Delete</Button>
	 * <Button variant="outline" href="/docs">Read the docs</Button>
	 * <Button size="sm" variant="secondary">Cancel</Button>
	 * <Button variant="ghost">Skip</Button>
	 * <Button variant="link">Forgot your password?</Button>
	 * <Button size="lg" block>Create account</Button>
	 * <Button icon aria-label="Menu">
	 * 	<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 6h18M3 12h18M3 18h18" stroke="currentColor" /></svg>
	 * </Button>
	 * <Button aria-pressed={on} onclick={() => (on = !on)}>Toggle</Button>
	 * ```
	 */
	export type ButtonProps = ButtonElementProps | ButtonLinkProps;
</script>

<script lang="ts">
	let {
		variant = 'primary',
		size = 'md',
		block = false,
		icon = false,
		href,
		disabled,
		class: className,
		children,
		...rest
	}: ButtonProps = $props();

	const classes = $derived(['btn', variant, size, { icon, block }, className]);

	/** Stops a disabled link from navigating or reaching the consumer's `onclick`. */
	function blockWhenDisabled(event: MouseEvent): void {
		event.preventDefault();
		event.stopImmediatePropagation();
	}
</script>

{#if href !== undefined}
	<a
		{href}
		class={classes}
		aria-disabled={disabled ? 'true' : undefined}
		tabindex={disabled ? -1 : undefined}
		data-part="button"
		{...rest as HTMLAnchorAttributes}
		onclickcapture={disabled ? blockWhenDisabled : (rest as HTMLAnchorAttributes).onclickcapture}
	>
		{@render children?.()}
	</a>
{:else}
	<button
		type="button"
		class={classes}
		{disabled}
		data-part="button"
		{...rest as HTMLButtonAttributes}
	>
		{@render children?.()}
	</button>
{/if}

<style>
	@layer bd.components {
		.btn {
			--button-block-padding: var(--padding-action-block);

			position: relative;
			display: inline-flex;
			align-items: center;
			justify-content: center;
			font: var(--font-action);
			text-transform: var(--text-transform);
			padding: var(--button-padding, var(--padding-action));
			gap: var(--button-gap, var(--gap-xs));
			min-height: var(--button-min-height);
			white-space: var(--button-white-space);
			cursor: pointer;
			text-decoration: none;

			border: var(--border-thin);
			border-radius: var(--button-radius, var(--radius));
			box-shadow: var(--button-shadow, var(--shadow-flat));
			outline: var(--outline-hidden);
			transition:
				transform var(--duration-press) ease,
				box-shadow var(--duration-press) ease,
				filter var(--duration-press) ease,
				background-color var(--button-duration-color) ease,
				color var(--button-duration-color) ease,
				border-color var(--button-duration-color) ease;

			&:not(.icon) > :global(svg) {
				flex-shrink: 0;
				width: var(--button-icon-size);
				height: var(--button-icon-size);
				margin-block: calc((1em - var(--button-icon-size)) / 2);
			}

			&:not(.icon) > :global(svg:first-child) {
				margin-inline-start: var(--button-icon-margin);
			}

			&:not(.icon) > :global(svg:first-child ~ :last-child) {
				margin-inline-end: var(--button-icon-end-margin, 0);
			}

			&:is(:disabled, [aria-disabled='true']) {
				opacity: var(--disabled-opacity, 1);
				background-color: var(--bg-disabled);
				color: var(--color-disabled);
				border-color: var(--color-border-disabled);
				box-shadow: var(--shadow-none);
				cursor: not-allowed;
			}

			&:not(:is(:disabled, [aria-disabled='true'])) {
				&:hover {
					z-index: 1;
					transform: translate(var(--offset-hover), var(--offset-hover));
					box-shadow: var(--shadow-hover);
					filter: var(--button-hover-filter);
				}
				&:focus-visible {
					transform: translate(var(--offset-hover), var(--offset-hover));
				}
				&:active {
					transform: var(
						--button-pressed-transform,
						translate(var(--offset-press), var(--offset-press))
					);
					box-shadow: var(--shadow-pressed);
					filter: var(--button-pressed-filter);
				}
				&:is([aria-current='page'], [aria-selected='true'], [aria-pressed='true']) {
					transform: translate(var(--offset-press), var(--offset-press));
					box-shadow: var(--shadow-pressed);
				}

				&.secondary {
					&:hover {
						background-color: var(--button-secondary-hover-bg);
						color: var(--button-secondary-hover-fg, var(--button-secondary-fg));
						filter: var(--button-secondary-hover-filter, var(--button-hover-filter));
						border-color: var(--button-secondary-hover-border-color, var(--color-line));
						box-shadow: var(--button-secondary-hover-shadow, var(--shadow-hover));
					}
					&:active,
					&:is([aria-current='page'], [aria-selected='true'], [aria-pressed='true']) {
						border-color: var(--button-secondary-active-border-color, var(--color-line));
						box-shadow: var(--button-secondary-pressed-shadow, var(--shadow-pressed));
					}
				}
				&.outline {
					&:hover {
						background-color: var(--button-outline-hover-bg);
						color: var(--button-outline-hover-fg, var(--button-outline-fg, var(--color-ink)));
						filter: var(--button-outline-hover-filter, var(--button-hover-filter));
					}
					&:active,
					&:is([aria-current='page'], [aria-selected='true'], [aria-pressed='true']) {
						background-color: var(--button-outline-pressed-bg);
					}
				}

				&:is(.primary, .secondary, .outline, .destructive, .ghost, .link):focus-visible:not(
						:active
					) {
					z-index: 1;
					box-shadow: var(--shadow-focus);
				}
				&.destructive:focus-visible:not(:active) {
					box-shadow: var(--shadow-focus-destructive);
				}

				&.destructive:hover {
					background-color: var(
						--button-destructive-hover-bg,
						var(--button-destructive-bg, var(--bg-destructive))
					);
					filter: var(--button-destructive-hover-filter, var(--button-hover-filter));
				}

				&:is(.primary, .destructive) {
					&:hover {
						box-shadow: var(--button-filled-shadow, var(--shadow-hover));
					}
					&:active,
					&:is([aria-current='page'], [aria-selected='true'], [aria-pressed='true']) {
						box-shadow: var(--button-filled-shadow, var(--shadow-pressed));
					}
				}
			}
		}

		.primary {
			background-color: var(--button-primary-bg);
			color: var(--button-primary-fg);
			border-color: var(--button-filled-border-color, var(--color-line));
		}

		.secondary {
			background-color: var(--button-secondary-bg);
			color: var(--button-secondary-fg);
			border-color: var(--button-secondary-border-color, var(--color-line));
		}

		.outline {
			background-color: var(--button-outline-bg, var(--bg-main));
			--color-ink: var(--color-on-surface);
			--color-ink-inverse: var(--color-on-surface-inverse);
			--color-muted: var(--color-on-surface-muted);
			color: var(--button-outline-fg, var(--color-ink));
			border: var(--border-outline);
			border-color: var(--button-outline-border-color, var(--color-line));
			box-shadow: var(--button-outline-shadow, var(--button-shadow, var(--shadow-flat)));
		}

		.btn.outline:focus-visible:not(:disabled, [aria-disabled='true']) {
			border-color: var(
				--button-outline-focus-border-color,
				var(--button-outline-border-color, var(--color-line))
			);
		}

		.destructive {
			background-color: var(--button-destructive-bg, var(--bg-destructive));
			color: var(--color-on-destructive, var(--color-on-accent));
			border-color: var(--button-filled-border-color, var(--color-line));
		}

		.ghost,
		.link {
			background-color: transparent;
			border-color: transparent;
			box-shadow: none;
		}

		.ghost {
			color: var(--color-on-surface);
		}

		.link {
			color: var(--button-link-fg, var(--link-primary-fg));
			text-underline-offset: var(--space-2);
		}

		.btn:is(.ghost, .link):not(:disabled, [aria-disabled='true']):is(
				:hover,
				:focus-visible,
				:active,
				[aria-current='page'],
				[aria-selected='true'],
				[aria-pressed='true']
			) {
			transform: none;
			filter: none;
		}

		.btn:is(.ghost, .link):not(:disabled, [aria-disabled='true']):not(:focus-visible) {
			box-shadow: none;
		}

		.btn.ghost:not(:disabled, [aria-disabled='true']):is(:hover, [aria-current='page']),
		.btn.ghost:not(:disabled, [aria-disabled='true']):is(
				[aria-selected='true'],
				[aria-pressed='true']
			) {
			background-color: var(--button-ghost-hover-bg, var(--button-outline-hover-bg));
		}

		.btn.link:not(:disabled, [aria-disabled='true']):is(:hover, :focus-visible) {
			text-decoration: underline;
		}

		.sm {
			--button-block-padding: var(--button-sm-padding-block);

			padding: var(--button-sm-padding);
			font-size: var(--button-sm-font-size);
			border-radius: var(--button-sm-radius, var(--button-radius, var(--radius)));
			gap: var(--button-sm-gap, var(--button-gap, var(--gap-xs)));
		}

		.lg {
			--button-block-padding: var(--button-lg-padding-block);

			padding: var(--button-lg-padding);
			font-size: var(--button-lg-font-size);
		}

		.block {
			display: flex;
			width: 100%;
		}

		.icon {
			width: fit-content;
			min-width: var(--button-square-size, var(--button-side));
			min-height: var(--button-square-size, var(--button-side));
			aspect-ratio: 1 / 1;
			padding: 0;

			--button-side: max(
				var(--button-min-height),
				1lh + 2 * var(--button-block-padding) + 2 * var(--border-width-thin)
			);
		}

		.icon > :global(svg:not([width])) {
			width: var(--button-icon-size);
			height: var(--button-icon-size);
		}

		.btn.primary:is(:disabled, [aria-disabled='true']) {
			background-color: var(--button-primary-disabled-bg, var(--bg-disabled));
			color: var(--button-primary-disabled-fg, var(--color-disabled));
			border-color: var(--button-primary-disabled-border-color, var(--color-border-disabled));
		}

		.btn.secondary:is(:disabled, [aria-disabled='true']) {
			background-color: var(--button-secondary-disabled-bg, var(--bg-disabled));
			color: var(--button-secondary-disabled-fg, var(--color-disabled));
			border-color: var(--button-secondary-disabled-border-color, var(--color-border-disabled));
		}

		.btn.outline:is(:disabled, [aria-disabled='true']) {
			background-color: var(--button-outline-disabled-bg, var(--bg-disabled));
			color: var(--button-outline-disabled-fg, var(--color-disabled));
			border-color: var(--button-outline-disabled-border-color, var(--color-border-disabled));
		}

		.btn:is(.ghost, .link):is(:disabled, [aria-disabled='true']) {
			background-color: transparent;
			border-color: transparent;
		}

		.btn.destructive:is(:disabled, [aria-disabled='true']) {
			background-color: var(--button-destructive-disabled-bg, var(--bg-disabled));
			color: var(--button-destructive-disabled-fg, var(--color-disabled));
			border-color: var(--button-destructive-disabled-border-color, var(--color-border-disabled));
		}
	}
</style>
