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
		/** Lays the other parts over the lower part of `Card.Media`, on a dark fade, for a more compact card. The card is then stacked, whatever `orientation` says. No effect without media. Defaults to `false`. */
		overlay?: boolean;
		/** Whether the component is narrower than `--card-breakpoint`. Bindable; the value you pass is the start before the browser measures, which the server cannot. Defaults to `false`. */
		narrow?: boolean;
		/** Card parts (`CardMedia`, `CardHeader`, `CardContent`, `CardFooter`). Receives whether the component is narrow. */
		children?: Snippet<[{ narrow: boolean }]>;
	};

	/** Props of a `Card.Root` rendered as a `<div>`. Also accepts any `<div>` attribute. */
	export type CardElementProps = CommonProps &
		Omit<HTMLAttributes<HTMLDivElement>, 'children'> & { href?: undefined };

	/**
	 * Props of a `Card.Root` rendered as a link. Also accepts any `<a>` attribute. Keep interactive
	 * elements out of its parts, since a link cannot contain buttons or other links.
	 */
	export type CardLinkProps = CommonProps &
		Omit<HTMLAnchorAttributes, 'children'> & {
			/** URL the card points to; its presence turns the whole card into an `<a>`. */
			href: string;
		};

	/**
	 * Props of `Card.Root`, a bordered container for card parts: a `<div>`, or a link when `href` is
	 * set, so the whole card can be opened in a new tab or copied as an address.
	 * With `orientation="horizontal"`, `Card.Media` fills the full height of a column on the start
	 * side, and the other parts stack in the column beside it. When the card is narrower than
	 * `--card-breakpoint` (`40rem`, measured on the card itself, not the viewport) it stacks like a
	 * vertical card. Side by side, it never grows taller than
	 * `--card-horizontal-max-height` (`90dvh`), where its content scrolls, and the content keeps at
	 * least `--card-content-min-height`. Size the media column with `mediaWidth`
	 * or `--card-media-width`; a `ratio` on `Card.Media` makes the card at least as tall as that ratio
	 * gives at that width.
	 * With `overlay`, `Card.Media` fills the whole card and the other parts sit over its lower part,
	 * leaving at least `--card-overlay-peek` of the image above them. They sit on a see-through shade
	 * (`--card-overlay-bg`) that fades into the image, and their text takes `--card-overlay-fg`, so it
	 * stays readable over any image. Links, `ghost` and `link` buttons take that
	 * colour too, other buttons and fields keep their theme colours. Give the media a `ratio` to size the card from it.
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
	 * <Card.Root overlay>
	 * 	<Card.Media src="/cover.jpg" alt="Cover" ratio="3 / 4" />
	 * 	<Card.Content><H3>Title over the cover</H3></Card.Content>
	 * </Card.Root>
	 *
	 * <Card.Root href="/manga/1">
	 * 	<Card.Content><H3>A card that is a link</H3></Card.Content>
	 * </Card.Root>
	 * ```
	 *
	 * `children` receives `narrow`, so the content can change with the width of the card, such as a
	 * different image:
	 *
	 * ```svelte
	 * <script lang="ts">
	 * 	import { Card } from 'brutal-diamond';
	 * <\/script>
	 *
	 * <Card.Root orientation="horizontal">
	 * 	{#snippet children({ narrow })}
	 * 		<Card.Media src={narrow ? '/cover-wide.jpg' : '/cover-tall.jpg'} alt="Cover" />
	 * 		<Card.Content>Body text.</Card.Content>
	 * 	{/snippet}
	 * </Card.Root>
	 * ```
	 */
	export type CardRootProps = CardElementProps | CardLinkProps;
</script>

<script lang="ts">
	import { trackNarrow } from '#lib/utils/narrow/narrow';
	import { provideNarrow } from '#lib/utils/narrow/narrow-context';

	let {
		orientation = 'vertical',
		overlay = false,
		mediaWidth,
		href,
		style,
		class: className,
		narrow = $bindable(false),
		children,
		...rest
	}: CardRootProps = $props();

	provideNarrow(() => narrow);
	const measure = trackNarrow('--card-breakpoint', (value) => (narrow = value), {
		batched: true
	});

	const layout = $derived(overlay ? 'vertical' : orientation);
	const styleValue = $derived(
		[mediaWidth && `--card-media-width: ${mediaWidth}`, style].filter(Boolean).join('; ') ||
			undefined
	);
</script>

{#snippet body()}
	{@render children?.({ narrow })}
{/snippet}

{#if href !== undefined}
	<a
		{href}
		data-part="card"
		class={['card', 'link', className]}
		data-orientation={layout}
		data-overlay={overlay ? '' : undefined}
		data-narrow={narrow ? '' : undefined}
		{@attach measure}
		style={styleValue}
		data-focus-surface
		{...rest as HTMLAnchorAttributes}
	>
		{@render body()}
	</a>
{:else}
	<div
		data-part="card"
		class={['card', className]}
		data-orientation={layout}
		data-overlay={overlay ? '' : undefined}
		data-narrow={narrow ? '' : undefined}
		{@attach measure}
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
			background-color: var(--card-bg, var(--bg-main));
			--color-ink: var(--color-on-surface);
			--color-ink-inverse: var(--color-on-surface-inverse);
			--color-muted: var(--color-on-surface-muted);
			color: var(--color-ink);
			border: var(--card-border, var(--border-thick));
			border-radius: var(--card-radius, var(--radius));
			box-shadow: var(--card-shadow, var(--shadow-raised));
		}

		.card.link {
			text-decoration: none;
		}

		.card[data-orientation='horizontal']:not([data-narrow]) {
			display: grid;
			grid-template-columns: minmax(0, 1fr);
			grid-template-rows: auto 1fr auto;
			max-height: var(--card-horizontal-max-height);
		}

		.card[data-orientation='horizontal']:not([data-narrow]):has(> :global(.card-media)) {
			grid-template-columns: minmax(0, var(--card-media-width)) minmax(0, 1fr);
		}

		.card[data-orientation='horizontal']:not([data-narrow]) > :global(:not(.card-media)) {
			grid-column: -2;
		}

		.card[data-orientation='horizontal']:not([data-narrow]) > :global(.card-media) {
			grid-column: 1;
			grid-row: 1 / 4;
		}

		.card[data-orientation='horizontal']:not([data-narrow]) > :global(.card-header) {
			grid-row: 1;
		}

		.card[data-orientation='horizontal']:not([data-narrow]) > :global(.card-content) {
			grid-row: 2;
			min-height: var(--card-content-min-height);
			overflow-y: auto;
		}

		.card[data-orientation='horizontal']:not([data-narrow]) > :global(.card-footer) {
			grid-row: 3;
		}

		.card[data-overlay]:has(> :global(.card-media)) {
			--bd-card-overlay-bg: var(--card-overlay-bg);
			--bd-card-link-fg: var(--link-primary-fg);
			display: grid;
			grid-template-columns: minmax(0, 1fr);
			grid-template-rows: minmax(var(--card-overlay-peek), 1fr) auto minmax(0, auto) auto;
		}

		.card[data-overlay] > :global(.card-media) {
			grid-area: 1 / 1 / -1;
		}

		.card[data-overlay]:has(> :global(.card-media)) > :global(:not(.card-media, [data-probe])) {
			--color-ink: var(--card-overlay-fg);
			--color-muted: var(--card-overlay-fg);
			--card-description-fg: var(--card-overlay-fg);
			--link-primary-fg: var(--card-overlay-fg);
			--button-link-fg: var(--card-overlay-fg);
			--button-ghost-hover-bg: color-mix(in srgb, var(--card-overlay-fg) 15%, transparent);
			--field-bg: var(--bg-main);
			color: var(--color-ink);
			border-color: transparent;
			position: relative;
			grid-column: 1;
			background-color: var(--bd-card-overlay-bg);
		}

		.card[data-overlay]:has(> :global(.card-media))
			> :global(:not(.card-media))
			:global(:is(a.link, .btn.link)) {
			text-decoration-line: underline;
			text-decoration-color: currentColor;
		}

		.card[data-overlay]:has(> :global(.card-media))
			> :global(:not(.card-media))
			:global(.btn.ghost:not(:disabled, [aria-disabled='true'])) {
			color: var(--card-overlay-fg);
		}

		.card[data-overlay]:has(> :global(.card-media)) :global([popover]) {
			--color-ink: var(--color-on-surface);
			--color-muted: var(--color-on-surface-muted);
			--card-description-fg: initial;
			--link-primary-fg: var(--bd-card-link-fg);
		}

		.card[data-overlay]:has(> :global(.card-media))::before {
			content: '';
			z-index: 1;
			grid-area: 1 / 1;
			align-self: end;
			height: 100%;
			max-height: calc(var(--card-overlay-peek) * 2);
			background: linear-gradient(
				transparent,
				color-mix(in srgb, var(--bd-card-overlay-bg) 10%, transparent) 20%,
				color-mix(in srgb, var(--bd-card-overlay-bg) 35%, transparent) 40%,
				color-mix(in srgb, var(--bd-card-overlay-bg) 65%, transparent) 60%,
				color-mix(in srgb, var(--bd-card-overlay-bg) 90%, transparent) 80%,
				var(--bd-card-overlay-bg)
			);
			pointer-events: none;
		}

		.card[data-overlay] > :global(.card-header) {
			grid-row: 2;
		}

		.card[data-overlay] > :global(.card-content) {
			grid-row: 3;
		}

		.card[data-overlay] > :global(.card-footer) {
			grid-row: 4;
		}

		.card[data-overlay] > :global(:nth-last-child(1 of :not([data-probe]))) {
			border-end-start-radius: inherit;
			border-end-end-radius: inherit;
		}

		.card:focus-visible,
		:global([role='tabpanel']:focus-visible) > .card {
			outline: var(--outline-hidden);
			box-shadow: var(--card-focus-shadow);
		}
	}
</style>
