<script lang="ts" module>
	import type { Snippet } from 'svelte';
	import type { HTMLAttributes } from 'svelte/elements';

	/**
	 * Props of `CardContent`, the body of a card. Also accepts any `<div>` attribute. When its
	 * content overflows and scrolls, it becomes focusable so keyboard users can scroll it; give it
	 * an `aria-label` to name it, or set your own `tabindex` to override.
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
	import { onMount } from 'svelte';

	let { class: className, children, ...rest }: CardContentProps = $props();

	let element: HTMLDivElement | undefined = $state();
	let scrollable = $state(false);

	onMount(() => {
		const check = () => {
			if (element) scrollable = element.scrollHeight > element.clientHeight;
		};
		const resize = new ResizeObserver(check);
		const mutation = new MutationObserver(check);
		if (element) {
			resize.observe(element);
			mutation.observe(element, { childList: true, subtree: true, characterData: true });
		}
		queueMicrotask(check);
		return () => {
			resize.disconnect();
			mutation.disconnect();
		};
	});
</script>

<!-- svelte-ignore a11y_no_noninteractive_tabindex -->
<div
	bind:this={element}
	class={['card-content', className]}
	tabindex={scrollable ? 0 : undefined}
	{...rest}
>
	{@render children?.()}
</div>

<style>
	@layer bd.components {
		.card-content {
			flex-grow: 1;
			display: flex;
			flex-direction: column;
			min-height: 0;
			overflow-y: auto;
			padding: var(--card-padding);
			gap: var(--card-content-gap, var(--gap-sm));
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
		.card-content:nth-last-child(1 of :not([data-probe])) {
			padding-bottom: var(--card-padding-edge);
		}
	}
</style>
