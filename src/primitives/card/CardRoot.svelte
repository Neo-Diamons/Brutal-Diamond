<script lang="ts" module>
	import type { Snippet } from 'svelte';
	import type { HTMLAnchorAttributes, HTMLAttributes } from 'svelte/elements';

	/** How the parts of a card are laid out. */
	export type CardOrientation = 'vertical' | 'horizontal';

	type CommonProps = {
		/** Stacks the parts (`'vertical'`) or puts the media beside them (`'horizontal'`). Defaults to `'vertical'`. */
		orientation?: CardOrientation;
		/** Width of the media column of a horizontal card, any CSS length like `'12rem'` or `'30%'`. Defaults to `--card-media-width`. */
		mediaWidth?: string;
		/** Card parts (`CardMedia`, `CardHeader`, `CardContent`, `CardFooter`). */
		children?: Snippet;
	};

	/** Props of a `Card.Root` rendered as a `<div>`. Also accepts any `<div>` attribute. */
	export type CardElementProps = CommonProps &
		HTMLAttributes<HTMLDivElement> & { href?: undefined };

	/**
	 * Props of a `Card.Root` rendered as a link. Also accepts any `<a>` attribute. Keep interactive
	 * elements out of its parts, since a link cannot contain buttons or other links.
	 */
	export type CardLinkProps = CommonProps &
		HTMLAnchorAttributes & {
			/** URL the card points to; its presence turns the whole card into an `<a>`. */
			href: string;
		};

	/**
	 * Props of `Card.Root`, a bordered container for card parts: a `<div>`, or a link when `href` is
	 * set, so the whole card can be opened in a new tab or copied as an address.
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
	 *
	 * <Card.Root href="/manga/1">
	 * 	<Card.Content><H3>A card that is a link</H3></Card.Content>
	 * </Card.Root>
	 * ```
	 */
	export type CardRootProps = CardElementProps | CardLinkProps;
</script>

<script lang="ts">
	let {
		orientation = 'vertical',
		mediaWidth,
		href,
		style,
		class: className,
		children,
		...rest
	}: CardRootProps = $props();

	const styleValue = $derived(
		[mediaWidth && `--card-media-width: ${mediaWidth}`, style].filter(Boolean).join('; ') ||
			undefined
	);
</script>

{#snippet body()}
	{@render children?.()}
{/snippet}

{#if href !== undefined}
	<a
		{href}
		class={['card', 'link', className]}
		data-orientation={orientation}
		style={styleValue}
		data-focus-surface
		{...rest as HTMLAnchorAttributes}
	>
		{@render body()}
	</a>
{:else}
	<div
		class={['card', className]}
		data-orientation={orientation}
		style={styleValue}
		data-focus-surface
		{...rest as HTMLAttributes<HTMLDivElement>}
	>
		{@render body()}
	</div>
{/if}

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
		}

		.card.link {
			text-decoration: none;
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
