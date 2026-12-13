<script lang="ts" module>
	import type { Snippet } from 'svelte';
	import type { HTMLAttributes } from 'svelte/elements';

	/** Props of `Table.Caption`, the title of a table. Also accepts any `<caption>` attribute. */
	export type TableCaptionProps = HTMLAttributes<HTMLElement> & {
		/** Title of the table. */
		children?: Snippet;
	};
</script>

<script lang="ts">
	let { class: className, children, ...rest }: TableCaptionProps = $props();
</script>

<caption class={['caption', className]} {...rest}>{@render children?.()}</caption>

<style>
	@layer bd.components {
		.caption {
			padding: var(--table-cell-padding);
			border-bottom: var(--table-border);
			font: var(--font-label);
			text-align: start;
		}
	}
</style>
