<script lang="ts" module>
	import type { Attachment } from 'svelte/attachments';
	import type { HTMLAttributes } from 'svelte/elements';

	/** Form of a skeleton placeholder. */
	export type SkeletonShape = 'text' | 'rect' | 'circle';

	/**
	 * Turns an element into its own loading placeholder: same size, same margins, no extra element.
	 * Its content is hidden and it cannot be focused or clicked until `loading` is `false`.
	 *
	 * Use it as an attachment on any element or component that spreads its attributes.
	 *
	 * @param loading - Whether the placeholder is shown instead of the real element.
	 * @returns An attachment to place on the element.
	 *
	 * @example
	 * ```svelte
	 * <script lang="ts">
	 * 	import { Button, Card, H3, P, skeleton } from 'brutal-diamond';
	 *
	 * 	let loading = $state(true);
	 * <\/script>
	 *
	 * <Card.Root>
	 * 	<Card.Header><H3 {@attach skeleton(loading)}>Weekly report</H3></Card.Header>
	 * 	<Card.Content><P {@attach skeleton(loading)}>Traffic grew by twelve percent.</P></Card.Content>
	 * 	<Card.Footer><Button {@attach skeleton(loading)}>Open report</Button></Card.Footer>
	 * </Card.Root>
	 * ```
	 */
	export function skeleton(loading: boolean = true): Attachment<HTMLElement> {
		return (element) => {
			if (!loading) return;

			const hasOwnShadow = getComputedStyle(element).boxShadow !== 'none';

			element.setAttribute('data-skeleton', '');
			if (hasOwnShadow) element.setAttribute('data-skeleton-shadowed', '');
			element.setAttribute('aria-busy', 'true');
			element.inert = true;

			return () => {
				element.removeAttribute('data-skeleton');
				element.removeAttribute('data-skeleton-shadowed');
				element.removeAttribute('aria-busy');
				element.inert = false;
			};
		};
	}

	/**
	 * Props of `Skeleton`, a placeholder shown while content loads. Also accepts any `<div>`
	 * attribute.
	 *
	 * To hide a real element while it loads, use the `skeleton` attachment instead. Without
	 * content, pick a `shape` and, for text, a number of `lines`.
	 *
	 * @example
	 * ```svelte
	 * <script lang="ts">
	 * 	import { Skeleton } from 'brutal-diamond';
	 * <\/script>
	 *
	 * <Skeleton shape="circle" />
	 * <Skeleton lines={3} />
	 * <Skeleton shape="rect" />
	 * ```
	 */
	export type SkeletonProps = HTMLAttributes<HTMLDivElement> & {
		/** Form of the placeholder: a line of text, a block or a round avatar. Defaults to `'text'`. */
		shape?: SkeletonShape;
		/** Number of text lines, the last one shorter. Only used with the `'text'` shape. Defaults to `1`. */
		lines?: number;
		/** Any CSS width. Defaults to the width of the shape. */
		width?: string;
		/** Any CSS height. Defaults to the height of the shape. */
		height?: string;
	};
</script>

<script lang="ts">
	let {
		shape = 'text',
		lines = 1,
		width,
		height,
		class: className,
		style,
		...rest
	}: SkeletonProps = $props();

	const sizeStyle = $derived(
		[width ? `--skeleton-width: ${width}` : '', height ? `--skeleton-height: ${height}` : '', style]
			.filter(Boolean)
			.join(';') || undefined
	);
	const lineCount = $derived(Math.max(1, Math.floor(lines)));
	const isMultiline = $derived(shape === 'text' && lineCount > 1);
</script>

{#if isMultiline}
	<div class={['lines', className]} style={sizeStyle} aria-hidden="true" {...rest}>
		{#each { length: lineCount }, index (index)}
			<div class="skeleton text"></div>
		{/each}
	</div>
{:else}
	<div
		data-part="skeleton"
		class={['skeleton', shape, className]}
		style={sizeStyle}
		aria-hidden="true"
		{...rest}
	></div>
{/if}

<style>
	@layer bd.components {
		.skeleton,
		:global([data-skeleton][data-skeleton][data-skeleton]) {
			--skeleton-edge: linear-gradient(var(--color-line), var(--color-line));
			background-color: var(--skeleton-bg);
			background-image:
				var(--skeleton-edge), var(--skeleton-edge), var(--skeleton-edge), var(--skeleton-edge),
				var(--skeleton-pattern);
			background-position:
				0 0,
				0 100%,
				0 0,
				100% 0,
				0 0;
			background-size:
				100% var(--skeleton-border-width),
				100% var(--skeleton-border-width),
				var(--skeleton-border-width) 100%,
				var(--skeleton-border-width) 100%,
				var(--skeleton-pattern-size) var(--skeleton-pattern-size);
			background-repeat: no-repeat, no-repeat, no-repeat, no-repeat, repeat;
			background-origin: border-box;
			background-clip: border-box;
			animation: var(--skeleton-animation);
		}

		.skeleton {
			flex-shrink: 0;
			border: 0;
			border-radius: var(--skeleton-radius, var(--radius));
			box-shadow: var(--skeleton-shadow);
		}

		:global([data-skeleton][data-skeleton][data-skeleton]) {
			color: transparent;
			text-shadow: none;
			resize: none;
			/* stylelint-disable-next-line declaration-no-important -- beats the pressed-state border rules */
			border-color: transparent !important;
			pointer-events: none;
		}

		:global([data-skeleton]:not([data-skeleton-shadowed])[data-skeleton][data-skeleton]) {
			box-shadow: var(--skeleton-shadow);
		}

		:global([data-skeleton] *),
		:global([data-skeleton]::before),
		:global([data-skeleton]::after) {
			visibility: hidden;
		}

		:global([data-skeleton][data-skeleton][data-skeleton]::-webkit-slider-runnable-track) {
			background: none;
			border-color: transparent;
		}

		:global([data-skeleton][data-skeleton][data-skeleton]::-moz-range-track) {
			background: none;
			border-color: transparent;
		}

		:global([data-skeleton][data-skeleton][data-skeleton]::-webkit-slider-thumb) {
			background: none;
			border-color: transparent;
			box-shadow: none;
		}

		:global([data-skeleton][data-skeleton][data-skeleton]::-moz-range-thumb) {
			background: none;
			border-color: transparent;
			box-shadow: none;
		}

		.text {
			width: var(--skeleton-width, 100%);
			height: var(--skeleton-height, 1lh);
		}

		.rect {
			width: var(--skeleton-width, 100%);
			height: var(--skeleton-height, var(--skeleton-rect-height));
		}

		.circle {
			width: var(--skeleton-width, var(--skeleton-height, var(--skeleton-circle-size)));
			height: var(--skeleton-height, var(--skeleton-width, var(--skeleton-circle-size)));
			--skeleton-edge: none;
			box-sizing: border-box;
			border: var(--skeleton-border-width) solid var(--color-line);
			border-radius: 50%;
			background-clip: padding-box;
		}

		.lines {
			display: grid;
			gap: var(--skeleton-gap);
			width: var(--skeleton-width, 100%);
		}

		.lines .text {
			width: 100%;
			height: var(--skeleton-height, 1lh);
		}

		.lines .text:last-child {
			width: var(--skeleton-last-line-width);
		}

		@media (prefers-reduced-motion: reduce) {
			.skeleton,
			:global([data-skeleton][data-skeleton][data-skeleton]) {
				animation: none;
			}
		}

		@keyframes -global-skeleton-pulse {
			from {
				opacity: 1;
			}
			to {
				opacity: 0.5;
			}
		}

		@keyframes -global-skeleton-slide {
			to {
				background-position:
					0 0,
					0 100%,
					0 0,
					100% 0,
					var(--skeleton-pattern-size) 0;
			}
		}
	}
</style>
