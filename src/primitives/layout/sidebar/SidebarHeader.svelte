<script lang="ts" module>
	import type { Snippet } from 'svelte';
	import type { HTMLAttributes } from 'svelte/elements';

	/**
	 * Props of `Sidebar.Header`, the top of a sidebar, which stays in place while the content
	 * scrolls. It usually holds a title or a search field. Also accepts any `<div>` attribute.
	 *
	 * @example
	 * ```svelte
	 * <script lang="ts">
	 * 	import { Input, Shell, Sidebar } from 'brutal-diamond';
	 * <\/script>
	 *
	 * <Shell.Root>
	 * 	<Sidebar.Root label="Navigation">
	 * 		<Sidebar.Header>
	 * 			<Input type="search" aria-label="Search" placeholder="Search" />
	 * 		</Sidebar.Header>
	 * 	</Sidebar.Root>
	 * </Shell.Root>
	 * ```
	 */
	export type SidebarHeaderProps = HTMLAttributes<HTMLDivElement> & {
		/** Content of the header: a title, a search field. */
		children?: Snippet;
	};
</script>

<script lang="ts">
	let { class: className, children, ...rest }: SidebarHeaderProps = $props();
</script>

<div {...rest} class={['header', className]}>
	{@render children?.()}
</div>

<style>
	@layer bd.components {
		.header {
			position: sticky;
			top: 0;
			z-index: 1;
			padding: var(--layout-padding);
			background: var(--layout-sidebar-bg);
			padding-bottom: var(--gap-sm);
		}
	}
</style>
