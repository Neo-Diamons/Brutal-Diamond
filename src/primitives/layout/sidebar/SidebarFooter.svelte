<script lang="ts" module>
	import type { Snippet } from 'svelte';
	import type { HTMLAttributes } from 'svelte/elements';

	/**
	 * Props of `Sidebar.Footer`, the bottom of a sidebar, which stays in view while the content
	 * scrolls. It usually holds the signed-in user and a link to the settings. Also accepts any
	 * `<div>` attribute.
	 *
	 * @example
	 * ```svelte
	 * <script lang="ts">
	 * 	import { Button, Shell, Sidebar } from 'brutal-diamond';
	 * <\/script>
	 *
	 * <Shell.Root>
	 * 	<Sidebar.Root label="Navigation">
	 * 		<Sidebar.Footer>
	 * 			<span>Ada Lovelace</span>
	 * 			<Button variant="outline" href="/settings">Settings</Button>
	 * 		</Sidebar.Footer>
	 * 	</Sidebar.Root>
	 * </Shell.Root>
	 * ```
	 */
	export type SidebarFooterProps = HTMLAttributes<HTMLDivElement> & {
		/** Content of the footer: a user, settings. */
		children?: Snippet;
	};
</script>

<script lang="ts">
	let { class: className, children, ...rest }: SidebarFooterProps = $props();
</script>

<div {...rest} class={['footer', className]}>
	{@render children?.()}
</div>

<style>
	@layer bd.components {
		.footer {
			position: sticky;
			bottom: 0;
			z-index: 1;
			display: flex;
			align-items: center;
			justify-content: space-between;
			gap: var(--layout-gap);
			padding: var(--layout-padding);
			background: var(--layout-sidebar-bg);
			border-top: var(--layout-border);
		}
	}
</style>
