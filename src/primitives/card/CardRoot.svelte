<script lang="ts" module>
	import type { Snippet } from 'svelte';
	import type { HTMLAttributes } from 'svelte/elements';

	/** How the parts of a card are laid out. */
	export type CardOrientation = 'vertical' | 'horizontal';

	/**
	 * Props of `Card.Root`, a bordered container for card parts. Also accepts any `<div>` attribute.
	 * With `orientation="horizontal"`, `Card.Media` fills the full height of a column on the start
	 * side, and the other parts stack in the column beside it. It never grows taller than
	 * `--card-horizontal-max-height` (`90dvh`), where its content scrolls, and the content keeps at
	 * least `--card-content-min-height`. Size the media column with `mediaWidth`
	 * or `--card-media-width`; a `ratio` on `Card.Media` makes the card at least as tall as that ratio
	 * gives at that width.
	 *
	 * @example
	 * ```svelte
	 * <script lang="ts">
	 * 	import { Button, Card, H3, P } from 'brutal-diamond';
	 * <\/script>
	 *
	 * <Card.Root orientation="horizontal">
	 * 	<Card.Media src="/cover.jpg" alt="Cover" />
	 * 	<Card.Header><H3>Title</H3></Card.Header>
	 * 	<Card.Content><P>Body text.</P></Card.Content>
	 * 	<Card.Footer flush>
	 * 		<Button variant="outline">Cancel</Button>
	 * 		<Button>Save</Button>
	 * 	</Card.Footer>
	 * </Card.Root>
	 * ```
	 */
	export type CardRootProps = HTMLAttributes<HTMLDivElement> & {
		/** Stacks the parts (`'vertical'`) or puts the media beside them (`'horizontal'`). Defaults to `'vertical'`. */
		orientation?: CardOrientation;
		/** Width of the media column of a horizontal card, any CSS length like `'12rem'` or `'30%'`. Defaults to `--card-media-width`. */
		mediaWidth?: string;
		/** Card parts (`CardMedia`, `CardHeader`, `CardContent`, `CardFooter`). */
		children?: Snippet;
	};
</script>

<script lang="ts">
	let {
		orientation = 'vertical',
		mediaWidth,
		style,
		class: className,
		children,
		...rest
	}: CardRootProps = $props();
</script>

<div
	class={['card', className]}
	data-orientation={orientation}
	style={[mediaWidth && `--card-media-width: ${mediaWidth}`, style].filter(Boolean).join('; ') ||
		undefined}
	data-focus-surface
	{...rest}
>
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
			border-radius: var(--radius);
			box-shadow: var(--shadow-raised);
			margin-bottom: var(--card-margin);
		}

		.card[data-orientation='horizontal'] {
			display: grid;
			grid-template-columns: minmax(0, 1fr);
			grid-template-rows: auto 1fr auto;
			max-height: var(--card-horizontal-max-height);
		}

		.card[data-orientation='horizontal']:has(> :global(.card-media)) {
			grid-template-columns: minmax(0, var(--card-media-width)) minmax(0, 1fr);
		}

		.card[data-orientation='horizontal'] > :global(:not(.card-media)) {
			grid-column: -2;
		}

		.card[data-orientation='horizontal'] > :global(.card-media) {
			grid-column: 1;
			grid-row: 1 / 4;
		}

		.card[data-orientation='horizontal'] > :global(.card-header) {
			grid-row: 1;
		}

		.card[data-orientation='horizontal'] > :global(.card-content) {
			grid-row: 2;
			min-height: var(--card-content-min-height);
			overflow-y: auto;
		}

		.card[data-orientation='horizontal'] > :global(.card-footer) {
			grid-row: 3;
		}

		.card:focus-visible,
		:global([role='tabpanel']:focus-visible) > .card {
			outline: var(--outline-hidden);
			box-shadow: var(--card-focus-shadow);
		}
	}
</style>
