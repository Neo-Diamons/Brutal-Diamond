<script lang="ts" module>
	import type { Snippet } from 'svelte';
	import type { HTMLAttributes } from 'svelte/elements';

	/** Props of `Table.Row`, a row of cells. Also accepts any `<tr>` attribute. */
	export type TableRowProps = HTMLAttributes<HTMLTableRowElement> & {
		/** Marks the row as selected. Defaults to `false`. */
		selected?: boolean;
		/** The `TableHead` or `TableCell`s of the row. */
		children?: Snippet;
	};
</script>

<script lang="ts">
	let { selected = false, class: className, children, ...rest }: TableRowProps = $props();
</script>

<tr class={['row', className]} aria-selected={selected ? 'true' : undefined} {...rest}>
	{@render children?.()}
</tr>

<style>
	@layer bd.components {
		.row:hover {
			background: var(--table-row-hover-bg);
		}
		.row[aria-selected='true'] {
			background: var(--table-row-selected-bg);
			color: var(--table-row-selected-fg);
		}
		.row[aria-selected='true'] > :global(:first-child) {
			box-shadow: var(--table-row-selected-marker);
		}
	}
</style>
