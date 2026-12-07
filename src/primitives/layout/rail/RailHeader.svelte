<script lang="ts" module>
	import type { Snippet } from 'svelte';
	import type { HTMLAttributes } from 'svelte/elements';

	/**
	 * Props of `Rail.Header`, the top of a rail, which usually holds the `Sidebar.Toggle`. Also
	 * accepts any `<li>` attribute.
	 *
	 * @example
	 * ```svelte
	 * <script lang="ts">
	 * 	import { Rail, Shell, Sidebar } from 'brutal-diamond';
	 * <\/script>
	 *
	 * <Shell.Root>
	 * 	<Rail.Root label="Sections">
	 * 		<Rail.Header><Sidebar.Toggle /></Rail.Header>
	 * 		<Rail.Item value="inbox" label="Inbox">Inbox icon</Rail.Item>
	 * 	</Rail.Root>
	 * 	<Sidebar.Root label="Navigation">Links</Sidebar.Root>
	 * </Shell.Root>
	 * ```
	 */
	export type RailHeaderProps = Omit<HTMLAttributes<HTMLLIElement>, 'children'> & {
		/** Content of the header, usually a `Sidebar.Toggle`. */
		children?: Snippet;
	};
</script>

<script lang="ts">
	let { class: className, children, ...rest }: RailHeaderProps = $props();
</script>

<li {...rest} class={['header', className]}>
	{@render children?.()}
</li>

<style>
	@layer bd.components {
		.header {
			display: flex;
			justify-content: center;
			padding-bottom: var(--layout-gap);
		}
	}
</style>
