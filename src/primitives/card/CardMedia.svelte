<script lang="ts" module>
	import type { HTMLImgAttributes } from 'svelte/elements';

	/** How a card image fills its box. */
	export type CardMediaFit = 'cover' | 'contain' | 'fill' | 'none' | 'scale-down';

	/**
	 * Props of `CardMedia`, the image of a card. Also accepts any `<img>` attribute. A placeholder
	 * showing `alt` replaces the image when `src` is missing or fails to load. Set `ratio` to size
	 * the media by aspect ratio instead of the default height, and `fit` to choose how the image
	 * fills it.
	 *
	 * @example
	 * ```svelte
	 * <script lang="ts">
	 * 	import { Card } from 'brutal-diamond';
	 * <\/script>
	 *
	 * <Card.Root>
	 * 	<Card.Media src="/cover.jpg" alt="Cover" ratio="16 / 9" fit="cover" />
	 * </Card.Root>
	 * ```
	 */
	export type CardMediaProps = HTMLImgAttributes & {
		/** Aspect ratio of the media, like `'16 / 9'` or `1`. Defaults to the card media height. */
		ratio?: string | number;
		/** How the image fills its box. Defaults to `'cover'`. */
		fit?: CardMediaFit;
	};
</script>

<script lang="ts">
	let {
		class: className,
		alt = '',
		ratio,
		fit = 'cover',
		onerror,
		...rest
	}: CardMediaProps = $props();

	let failedSrc = $state<string | null | undefined>();
	const failed = $derived(failedSrc === rest.src);
</script>

<div
	class={['card-media', className]}
	data-ratio={ratio === undefined ? undefined : ''}
	style:--card-media-ratio={ratio}
	style:--card-media-fit={fit}
>
	{#if rest.src && !failed}
		<img
			{alt}
			{...rest}
			onerror={(event) => {
				failedSrc = rest.src;
				onerror?.(event);
			}}
		/>
	{:else}
		<div class="fallback" role="img" aria-label={alt}>
			<svg
				viewBox="0 0 24 24"
				aria-hidden="true"
				fill="none"
				stroke="currentColor"
				stroke-width="2"
			>
				<path d="M3 7h5l2-3h4l2 3h5v13H3z" />
				<circle cx="12" cy="13" r="4" />
			</svg>
			<span>{alt}</span>
		</div>
	{/if}
</div>

<style>
	@layer bd.components {
		.card-media {
			width: 100%;
			border-bottom: var(--card-media-border, var(--border-thick));
			background-color: var(--card-media-bg, var(--bg-canvas));
		}

		.card-media:first-child {
			overflow: hidden;
			border-start-start-radius: inherit;
			border-start-end-radius: inherit;
		}

		.card-media[data-ratio] {
			aspect-ratio: var(--card-media-ratio);
		}

		img,
		.fallback {
			display: block;
			width: 100%;
			height: var(--card-media-height);
		}

		:global(.card[data-orientation='horizontal']:not([data-narrow])) > .card-media {
			position: relative;
			min-height: var(--card-media-height);
			border-bottom: var(--border-none);
			border-inline-end: var(--card-media-border, var(--border-thick));
		}

		:global(.card[data-orientation='horizontal']:not([data-narrow])) > .card-media:first-child {
			border-start-end-radius: 0;
			border-end-start-radius: inherit;
		}

		:global(.card[data-orientation='horizontal']:not([data-narrow])) > .card-media img,
		:global(.card[data-orientation='horizontal']:not([data-narrow])) > .card-media .fallback {
			position: absolute;
			inset: 0;
			height: 100%;
		}

		[data-ratio] img,
		[data-ratio] .fallback {
			height: 100%;
		}

		:global(.card[data-overlay]) > .card-media {
			position: relative;
			align-self: stretch;
			overflow: hidden;
			min-height: var(--card-media-height);
			border-radius: inherit;
			border-bottom: var(--border-none);
		}

		:global(.card[data-overlay]) > .card-media img,
		:global(.card[data-overlay]) > .card-media .fallback {
			position: absolute;
			inset: 0;
			height: 100%;
		}

		:global(.card[data-overlay]) > .card-media .fallback {
			align-items: flex-start;
			padding-top: var(--card-padding-edge);
		}

		img {
			object-fit: var(--card-media-fit);
		}

		.fallback {
			display: flex;
			align-items: center;
			justify-content: center;
			gap: var(--gap-xs);
			color: var(--color-muted);
			font: var(--font-field);
		}

		.fallback svg {
			flex-shrink: 0;
			width: 1.25em;
			height: 1.25em;
		}
	}
</style>
