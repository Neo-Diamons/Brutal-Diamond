<script lang="ts" module>
	import type { Snippet } from 'svelte';
	import type { HTMLAttributes } from 'svelte/elements';

	/** Props of `Table.Body`, the `<tbody>` group of rows. Also accepts any `<tbody>` attribute. */
	export type TableBodyProps = HTMLAttributes<HTMLTableSectionElement> & {
		/** The `TableRow`s of the group. */
		children?: Snippet;
	};
</script>

<script lang="ts">
	let { class: className, children, ...rest }: TableBodyProps = $props();
</script>

<tbody class={['body', className]} {...rest}>{@render children?.()}</tbody>

<style>
	@layer bd.components {
		.body :global(tr:not(:last-child)) {
			border-bottom: var(--table-row-border);
		}
	}
</style>
