<script lang="ts" module>
	import type { Snippet } from 'svelte';
	import type { HTMLAttributes } from 'svelte/elements';

	/**
	 * Props of `CardContent`, the body of a card. Also accepts any `<div>` attribute.
	 *
	 * @example
	 * ```svelte
	 * <script lang="ts">
	 * 	import { Card, P } from 'brutal-diamond';
	 * <\/script>
	 *
	 * <Card.Root>
	 * 	<Card.Content><P>Body text.</P></Card.Content>
	 * </Card.Root>
	 * ```
	 */
	export type CardContentProps = HTMLAttributes<HTMLDivElement> & {
		/** Content of the card body. */
		children?: Snippet;
	};
</script>

<script lang="ts">
	let { class: className, children, ...rest }: CardContentProps = $props();
</script>

<div class={['card-content', className]} {...rest}>
	{@render children?.()}
</div>

<style>
	@layer bd.components {
		.card-content {
			flex-grow: 1;
			display: flex;
			flex-direction: column;
			padding: var(--card-padding);
			gap: var(--gap-sm);
		}

		.card-content:first-child,
		:global(.card-media) + .card-content {
			padding-top: var(--card-padding-edge);
		}

		:global(.card-header) + .card-content {
			padding-top: var(--card-padding-join);
		}

		.card-content > :global(*) {
			margin-bottom: 0;
		}

		.card-content:has(+ :global(.card-footer)),
		.card-content:last-child {
			padding-bottom: var(--card-padding-edge);
		}
	}
</style>
