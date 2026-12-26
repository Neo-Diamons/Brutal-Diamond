<script lang="ts" module>
	import type { Snippet } from 'svelte';
	import type { HTMLAttributes } from 'svelte/elements';

	/** Props of `Table.Header`, the `<thead>` group of rows. Also accepts any `<thead>` attribute. */
	export type TableHeaderProps = HTMLAttributes<HTMLTableSectionElement> & {
		/** The `TableRow`s of the group. */
		children?: Snippet;
	};
</script>

<script lang="ts">
	let { class: className, children, ...rest }: TableHeaderProps = $props();
</script>

<thead class={['header', className]} {...rest}>{@render children?.()}</thead>

<style>
	@layer bd.components {
		.header {
			background: var(--table-head-bg);
			color: var(--table-head-fg);
			border-bottom: var(--table-header-border, var(--table-border));
		}
	}
</style>
