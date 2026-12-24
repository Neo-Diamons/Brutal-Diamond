<script lang="ts" module>
	import type { Snippet } from 'svelte';
	import type { HTMLAttributes } from 'svelte/elements';

	/**
	 * Props of `Sidebar.Content`, the scrolling middle of a sidebar that holds its sections and
	 * groups. Also accepts any `<div>` attribute.
	 *
	 * @example
	 * ```svelte
	 * <script lang="ts">
	 * 	import { List, Shell, Sidebar } from 'brutal-diamond';
	 * <\/script>
	 *
	 * <Shell.Root>
	 * 	<Sidebar.Root label="Navigation">
	 * 		<Sidebar.Content>
	 * 			<List.Root><List.Item href="/inbox">Inbox</List.Item></List.Root>
	 * 		</Sidebar.Content>
	 * 	</Sidebar.Root>
	 * </Shell.Root>
	 * ```
	 */
	export type SidebarContentProps = HTMLAttributes<HTMLDivElement> & {
		/** The `Sidebar.Section`s and `Sidebar.Group`s, or any content. */
		children?: Snippet;
	};
</script>

<script lang="ts">
	let { class: className, children, ...rest }: SidebarContentProps = $props();
</script>

<div {...rest} class={['content', className]}>
	{@render children?.()}
</div>

<style>
	@layer bd.components {
		.content {
			display: flex;
			flex: 1;
			flex-direction: column;
			min-width: 0;
			gap: var(--layout-gap);
			padding: var(--layout-padding);
		}
	}
</style>
