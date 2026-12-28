<script lang="ts" module>
	import type { PaginationMessages } from '#lib/utils/i18n/messages.svelte';
	import type { HTMLAttributes } from 'svelte/elements';

	type CommonProps = {
		/** Current page, starting at 1. Bindable. Defaults to `1`. */
		page?: number;
		/** Total number of pages. */
		pageCount: number;
		/** Pages shown on each side of the current one. Defaults to `1`. */
		siblingCount?: number;
		/** Pages always shown at the start and at the end of the bar. Defaults to `0`. */
		boundaryCount?: number;
		/** Shows a `…` where pages are hidden. Defaults to `false`. */
		showEllipsis?: boolean;
		/** Shows buttons to go to the first and the last page. Defaults to `false`. */
		showFirstLast?: boolean;
		/** Shows the previous and next page buttons. Defaults to `true`. */
		showPrevNext?: boolean;
		/**
		 * Pages skipped by the skip back and skip forward buttons. Defaults to `10`; `0` hides them,
		 * and they are also hidden when the bar has no more pages than this.
		 */
		skip?: number;
		/** Disables every control of the bar. Defaults to `false`. */
		disabled?: boolean;
		/** Texts of the component, to translate or reword. */
		messages?: Partial<PaginationMessages>;
		/** Called with the new page when the user picks one. */
		onpagechange?: (page: number) => void;
	};

	/**
	 * Props of `Pagination`, a bar to move between numbered pages. Also accepts any `<nav>`
	 * attribute.
	 *
	 * @example
	 * ```svelte
	 * <script lang="ts">
	 * 	import { Pagination } from 'brutal-diamond';
	 *
	 * 	let page = $state(1);
	 * <\/script>
	 *
	 * <Pagination bind:page pageCount={20} />
	 * <Pagination page={3} pageCount={20} siblingCount={2} onpagechange={(next) => console.log(next)} />
	 * <Pagination bind:page pageCount={100} boundaryCount={1} showEllipsis showFirstLast skip={20} />
	 * <Pagination bind:page pageCount={100} siblingCount={2} skip={0} showPrevNext={false} />
	 * <Pagination pageCount={5} disabled />
	 * ```
	 */
	export type PaginationProps = CommonProps & Omit<HTMLAttributes<HTMLElement>, 'children'>;
</script>

<script lang="ts">
	import { resolveMessages } from '#lib/utils/i18n/messages.svelte';
	import Button from '#lib/primitives/button/Button.svelte';
	import { getPageItems, toCount, toPage } from './pages';

	let {
		page = $bindable(1),
		pageCount,
		siblingCount = 1,
		boundaryCount = 0,
		showEllipsis = false,
		showFirstLast = false,
		showPrevNext = true,
		skip = 10,
		disabled = false,
		onpagechange,
		messages,
		class: className,
		...rest
	}: PaginationProps = $props();

	const total = $derived(toCount(pageCount));
	const current = $derived(toPage(page, total));
	const items = $derived(
		getPageItems({ page: current, pageCount: total, siblingCount, boundaryCount, showEllipsis })
	);
	const isFirst = $derived(current <= 1);
	const isLast = $derived(current >= total);
	const skipSize = $derived(skip > 1 && skip < total ? Math.floor(skip) : 0);

	const text = $derived(
		resolveMessages<PaginationMessages>(
			'pagination',
			{
				label: 'Pagination',
				page: (number) => `Page ${number}`,
				first: 'First page',
				previous: 'Previous page',
				next: 'Next page',
				last: 'Last page',
				skipBack: (pages) => `Skip back ${pages} pages`,
				skipForward: (pages) => `Skip forward ${pages} pages`
			},
			messages
		)
	);

	/** Moves to `requested`, kept inside the page range, and tells the consumer if it changed. */
	function goTo(requested: number): void {
		const next = toPage(requested, total);
		if (next === current) return;

		page = next;
		onpagechange?.(next);
	}
</script>

{#snippet control(label: string, target: number, isOff: boolean, path: string)}
	<li>
		<Button
			icon
			variant="outline"
			aria-label={label}
			disabled={disabled || isOff}
			onclick={() => goTo(target)}
		>
			<svg viewBox="0 0 24 24" aria-hidden="true">
				<path d={path} fill="none" stroke="currentColor" stroke-width="3" />
			</svg>
		</Button>
	</li>
{/snippet}

<nav aria-label={text.label} class={['pagination', className]} {...rest}>
	<ul>
		{#if showFirstLast}
			{@render control(text.first, 1, isFirst, 'M17 5l-7 7 7 7M6 5v14')}
		{/if}
		{#if skipSize}
			{@render control(
				text.skipBack(skipSize),
				current - skipSize,
				isFirst,
				'M13 5l-7 7 7 7M20 5l-7 7 7 7'
			)}
		{/if}
		{#if showPrevNext}
			{@render control(text.previous, current - 1, isFirst, 'M15 5l-7 7 7 7')}
		{/if}
		{#each items as item (item)}
			<li>
				{#if typeof item === 'number'}
					<Button
						icon
						variant={item === current ? 'primary' : 'outline'}
						aria-label={text.page(item)}
						aria-current={item === current ? 'page' : undefined}
						tabindex={item === current ? -1 : undefined}
						{disabled}
						onclick={() => goTo(item)}
					>
						{item}
					</Button>
				{:else}
					<span class="ellipsis" aria-hidden="true">…</span>
				{/if}
			</li>
		{/each}
		{#if showPrevNext}
			{@render control(text.next, current + 1, isLast, 'M9 5l7 7-7 7')}
		{/if}
		{#if skipSize}
			{@render control(
				text.skipForward(skipSize),
				current + skipSize,
				isLast,
				'M11 5l7 7-7 7M4 5l7 7-7 7'
			)}
		{/if}
		{#if showFirstLast}
			{@render control(text.last, total, isLast, 'M7 5l7 7-7 7M18 5v14')}
		{/if}
	</ul>
</nav>

<style>
	@layer bd.components {
		.pagination ul {
			display: flex;
			flex-wrap: wrap;
			align-items: flex-start;
			gap: var(--gap-xs);
			margin: 0;
			padding: 0;
			list-style: none;
		}

		.pagination li {
			display: flex;
		}

		.pagination svg:dir(rtl) {
			transform: scaleX(-1);
		}

		.pagination li > :global(.btn),
		.ellipsis {
			box-sizing: border-box;
			min-width: var(--pagination-size);
			min-height: var(--pagination-size);
			margin-bottom: var(--margin-button);
		}

		.pagination li > :global(.btn) {
			width: auto;
			aspect-ratio: auto;
			padding-block: 0;
			padding-inline: var(--padding-icon);
		}

		.pagination svg {
			width: var(--button-icon-size);
			height: var(--button-icon-size);
		}

		.ellipsis {
			display: inline-flex;
			align-items: center;
			justify-content: center;
			font: var(--font-action);
			color: var(--color-ink);
		}
	}
</style>
