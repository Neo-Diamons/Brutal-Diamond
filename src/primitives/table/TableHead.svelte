<script lang="ts" module>
	import type { Snippet } from 'svelte';
	import type { HTMLThAttributes } from 'svelte/elements';

	import type { TableAlign } from './TableCell.svelte';

	/** Sort direction of a column, as exposed through `aria-sort`. */
	export type TableSort = 'ascending' | 'descending' | 'none';

	/** Props of `Table.Head`, a header cell. Also accepts any `<th>` attribute but `align` and `aria-sort`. */
	export type TableHeadProps = Omit<HTMLThAttributes, 'align' | 'aria-sort'> & {
		/** Horizontal alignment of the content. Defaults to `'start'`. */
		align?: TableAlign;
		/** Current sort direction of the column. Only used with `onsort`. Defaults to `'none'`. */
		sort?: TableSort;
		/** Makes the column sortable: the header becomes a button that calls this when clicked. */
		onsort?: (event: MouseEvent) => void;
		/** Content of the header cell. */
		children?: Snippet;
	};
</script>

<script lang="ts">
	let {
		align = 'start',
		sort = 'none',
		onsort,
		class: className,
		children,
		...rest
	}: TableHeadProps = $props();

	const indicators: Record<TableSort, string> = {
		ascending: 'M6 15l6-6 6 6',
		descending: 'M6 9l6 6 6-6',
		none: 'M7 9l5-5 5 5M7 15l5 5 5-5'
	};
</script>

<th
	data-part="table-head"
	class={['head', align, className]}
	scope="col"
	aria-sort={onsort ? sort : undefined}
	{...rest}
>
	{#if onsort}
		<button type="button" class="sort" onclick={onsort}>
			{@render children?.()}
			<svg class="indicator" viewBox="0 0 24 24" aria-hidden="true">
				<path d={indicators[sort]} fill="none" stroke="currentColor" stroke-width="3" />
			</svg>
		</button>
	{:else}
		{@render children?.()}
	{/if}
</th>

<style>
	@layer bd.components {
		.head {
			padding: var(--table-cell-padding);
			font: var(--table-head-font, var(--font-label));
			vertical-align: middle;
		}
		.head :global(.field) {
			margin-bottom: 0;
		}
		.start {
			text-align: start;
		}
		.center {
			text-align: center;
		}
		.end {
			text-align: end;
		}
		.sort {
			display: inline-flex;
			align-items: center;
			gap: var(--gap-md);
			padding: 0;
			background: none;
			color: inherit;
			border: 0;
			font: inherit;
			cursor: pointer;
		}
		.sort:focus-visible {
			outline: var(--table-sort-focus-outline);
			outline-offset: var(--table-sort-focus-offset);
			box-shadow: var(--table-sort-focus-shadow);
		}
		.indicator {
			flex-shrink: 0;
			width: 1.25em;
			height: 1.25em;
			color: var(--color-muted);
		}
		.head[aria-sort='ascending'] .indicator,
		.head[aria-sort='descending'] .indicator {
			color: inherit;
		}
	}
</style>
