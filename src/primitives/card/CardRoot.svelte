<script lang="ts" module>
	import type { Snippet } from 'svelte';
	import type { HTMLAttributes } from 'svelte/elements';

	/**
	 * Props of `Card.Root`, a bordered container for card parts. Also accepts any `<div>` attribute.
	 *
	 * @example
	 * ```svelte
	 * <script lang="ts">
	 * 	import { Button, Card, H3, P } from 'brutal-diamond';
	 * <\/script>
	 *
	 * <Card.Root>
	 * 	<Card.Media src="/cover.jpg" alt="Cover" />
	 * 	<Card.Header><H3>Title</H3></Card.Header>
	 * 	<Card.Content><P>Body text.</P></Card.Content>
	 * 	<Card.Footer split>
	 * 		<Button variant="outline">Cancel</Button>
	 * 		<Button>Save</Button>
	 * 	</Card.Footer>
	 * </Card.Root>
	 * ```
	 */
	export type CardRootProps = HTMLAttributes<HTMLDivElement> & {
		/** Card parts (`CardMedia`, `CardHeader`, `CardContent`, `CardFooter`). */
		children?: Snippet;
	};
</script>

<script lang="ts">
	let { class: className, children, ...rest }: CardRootProps = $props();
</script>

<div class={['card', className]} data-focus-surface {...rest}>
	{@render children?.()}
</div>

<style>
	@layer bd.components {
		.card {
			display: flex;
			flex-direction: column;
			background-color: var(--bg-main);
			--color-ink: var(--color-on-surface);
			--color-ink-inverse: var(--color-on-surface-inverse);
			--color-muted: var(--color-on-surface-muted);
			color: var(--color-ink);
			border: var(--border-thick);
			border-radius: var(--radius-sharp);
			box-shadow: var(--shadow-card);
			margin-bottom: var(--margin-card);
		}

		.card:focus-visible,
		:global([role='tabpanel']:focus-visible) > .card {
			outline: var(--border-width-sm) solid transparent;
			box-shadow: var(--shadow-card-focus);
		}
	}
</style>
