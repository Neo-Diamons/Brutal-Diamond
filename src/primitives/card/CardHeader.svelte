<script lang="ts" module>
	import type { Snippet } from 'svelte';
	import type { HTMLAttributes } from 'svelte/elements';

	/**
	 * Props of `CardHeader`, the title area of a card, with room for actions (a menu, a button) at
	 * its end. Also accepts any `<div>` attribute.
	 *
	 * @example
	 * ```svelte
	 * <script lang="ts">
	 * 	import { Button, Card, H3 } from 'brutal-diamond';
	 * <\/script>
	 *
	 * <Card.Root>
	 * 	<Card.Header>
	 * 		<H3>Title</H3>
	 * 		{#snippet actions()}
	 * 			<Button size="sm" variant="outline">Edit</Button>
	 * 		{/snippet}
	 * 	</Card.Header>
	 * </Card.Root>
	 * ```
	 */
	export type CardHeaderProps = HTMLAttributes<HTMLDivElement> & {
		/** Content of the header, typically a heading. */
		children?: Snippet;
		/** Controls shown at the end of the header, beside the title; kept on one line. */
		actions?: Snippet;
	};
</script>

<script lang="ts">
	let { class: className, children, actions, ...rest }: CardHeaderProps = $props();
</script>

<div class={['card-header', { 'has-actions': actions }, className]} {...rest}>
	{#if actions}
		<div class="title">{@render children?.()}</div>
		<div class="actions">{@render actions()}</div>
	{:else}
		{@render children?.()}
	{/if}
</div>

<style>
	@layer bd.components {
		.card-header :global(h3),
		.card-header > :global(:last-child) {
			margin-bottom: 0;
		}

		.card-header {
			padding: var(--card-padding);
		}

		.card-header.has-actions {
			display: flex;
			align-items: center;
			justify-content: space-between;
			gap: var(--card-header-gap);
		}

		.card-header.has-actions:has(+ :global(.card-content)) {
			padding-bottom: var(--card-padding-join);
		}

		.title {
			flex: 1;
			min-width: 0;
		}

		.actions {
			display: flex;
			flex-shrink: 0;
			align-items: center;
			gap: var(--gap-xs);
			padding-inline-end: var(--shadow-offset);
		}

		.card-header:has(+ :global(.card-content)) {
			padding-bottom: 0;
		}

		.card-header:first-child,
		:global(.card-media) + .card-header {
			padding-top: var(--card-padding-edge);
		}
	}
</style>
