<script lang="ts" module>
	import type { Snippet } from 'svelte';
	import type { HTMLTdAttributes } from 'svelte/elements';

	/** Horizontal alignment of the content of a table cell. */
	export type TableAlign = 'start' | 'center' | 'end';

	/** Props of `Table.Cell`, a data cell. Also accepts any `<td>` attribute but `align`. */
	export type TableCellProps = Omit<HTMLTdAttributes, 'align'> & {
		/** Horizontal alignment of the content. Defaults to `'start'`. */
		align?: TableAlign;
		/** Content of the cell. */
		children?: Snippet;
	};
</script>

<script lang="ts">
	let { align = 'start', class: className, children, ...rest }: TableCellProps = $props();
</script>

<td class={['cell', align, className]} {...rest}>{@render children?.()}</td>

<style>
	@layer bd.components {
		.cell {
			padding: var(--table-cell-padding);
			vertical-align: middle;
		}
		.cell :global(.field) {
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
	}
</style>
