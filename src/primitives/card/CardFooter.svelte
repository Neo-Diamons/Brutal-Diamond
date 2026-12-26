<script lang="ts" module>
	import type { Snippet } from 'svelte';
	import type { HTMLAttributes } from 'svelte/elements';

	/**
	 * Props of `CardFooter`, the action row of a card. Also accepts any `<div>` attribute.
	 *
	 * @example
	 * ```svelte
	 * <script lang="ts">
	 * 	import { Button, Card } from 'brutal-diamond';
	 * <\/script>
	 *
	 * <Card.Root>
	 * 	<Card.Footer flush>
	 * 		<Button variant="outline">Cancel</Button>
	 * 		<Button>Save</Button>
	 * 	</Card.Footer>
	 * </Card.Root>
	 * ```
	 */
	export type CardFooterProps = HTMLAttributes<HTMLDivElement> & {
		/** Gives every button an equal share of the row, flush with the card edges. Defaults to `false`. */
		flush?: boolean;
		/** Content of the footer, typically `Button`s. */
		children?: Snippet;
	};
</script>

<script lang="ts">
	let { flush = false, class: className, children, ...rest }: CardFooterProps = $props();
</script>

<div class={['card-footer', flush && 'flush', className]} {...rest}>
	{@render children?.()}
</div>

<style>
	@layer bd.components {
		.card-footer {
			display: flex;
			justify-content: flex-end;
			align-items: stretch;
			padding: var(--card-footer-padding);
			gap: var(--card-footer-gap);
			border-top: var(--card-footer-border);
			background-color: var(--card-footer-bg, transparent);
		}

		:global(.card-content) + .card-footer {
			padding-top: var(--card-footer-join-padding, 0);
		}

		.card-footer:nth-last-child(1 of :not([data-probe])) {
			padding-bottom: var(--card-footer-padding-end);
		}

		.card-footer:not(:has(~ :global(:is(.card-header, .card-content, .card-media, .card-footer)))) {
			border-end-start-radius: inherit;
			border-end-end-radius: inherit;
		}

		.card-footer :global(.btn) {
			flex-grow: var(--card-footer-button-grow);
			width: auto;
			min-width: var(--button-min-width);
			margin-bottom: var(--card-footer-button-margin);
			border: var(--card-footer-button-border);
		}

		.card-footer :global(.btn:is(.ghost, .link)) {
			border-color: transparent;
		}

		.card-footer :global(.btn + .btn) {
			border-inline-start: var(--card-footer-divider-border);
		}

		.card-footer :global(.btn:is(.primary, .destructive)),
		.card-footer :global(.btn:is(.primary, .destructive) + .btn) {
			border-inline-start-color: var(--button-filled-border-color, var(--color-line));
		}

		.card-footer:not(.flush) :global(.btn.outline) {
			border: var(--card-footer-outline-border, var(--card-footer-button-border));
		}

		.card-footer.flush {
			--card-footer-padding: var(--size-none);
			--card-footer-padding-end: var(--size-none);
			--card-footer-gap: var(--size-none);
			--card-footer-button-margin: var(--size-none);
			--card-footer-button-grow: 1;
			--card-footer-border: var(--border-none);
			--card-footer-button-border: var(--border-none);
			--card-footer-divider-border: var(--border-thick);
			--card-footer-bg: transparent;
			--card-footer-join-padding: var(--size-none);
			--button-radius: var(--size-none);
			--button-sm-radius: var(--size-none);
			display: grid;
			grid-auto-flow: column;
			grid-auto-columns: 1fr;
		}

		.card-footer.flush :global(.btn) {
			min-width: 0;
			width: auto;
			border-top: var(--border-thick);
			border-inline: none;
			border-block-end: none;
			box-shadow: var(--shadow-none);
			outline-offset: calc(var(--border-width-thin) * -1);
		}

		.card-footer.flush :global(.btn:first-child) {
			border-end-start-radius: inherit;
		}

		.card-footer.flush :global(.btn:last-child) {
			border-end-end-radius: inherit;
		}

		.card-footer.flush :global(.btn + .btn) {
			width: calc(100% + var(--card-footer-divider-overlap));
			margin-inline-start: calc(var(--card-footer-divider-overlap) * -1);
			border-inline-start: var(--card-footer-divider-start-border);
		}

		.card-footer.flush :global(.btn:not(:last-child)) {
			border-inline-end: var(--card-footer-divider-border);
		}

		.card-footer.flush
			:global(.btn:not(:is(:disabled, [aria-disabled='true'])):is(:hover, :focus-visible)) {
			transform: translateY(calc(var(--shadow-offset) * -1));
			box-shadow: 0 var(--shadow-offset) 0 var(--color-line);
		}

		.card-footer.flush
			:global(
				.btn:not(:is(:disabled, [aria-disabled='true'])):is(
						:active,
						[aria-pressed='true'],
						[aria-selected='true'],
						[aria-current='page']
					)
			) {
			transform: none;
			box-shadow: var(--shadow-none);
		}
	}
</style>
