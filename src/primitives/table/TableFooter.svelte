<script lang="ts" module>
	import type { Snippet } from 'svelte';
	import type { HTMLAttributes } from 'svelte/elements';

	/** Props of `Table.Footer`, the `<tfoot>` group of rows. Also accepts any `<tfoot>` attribute. */
	export type TableFooterProps = HTMLAttributes<HTMLTableSectionElement> & {
		/** The `TableRow`s of the group. */
		children?: Snippet;
	};
</script>

<script lang="ts">
	let { class: className, children, ...rest }: TableFooterProps = $props();
</script>

<tfoot class={['footer', className]} {...rest}>{@render children?.()}</tfoot>

<style>
	@layer bd.components {
		.footer {
			background: var(--table-head-bg);
			color: var(--table-head-fg);
			border-top: var(--table-border);
		}
	}
</style>
