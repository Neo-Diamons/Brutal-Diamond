<script lang="ts" module>
	import type { Snippet } from 'svelte';
	import type { HTMLAttributes } from 'svelte/elements';

	/**
	 * Props of `Sidebar.Section`, the content of one rail value, rendered only while that
	 * value is active. Without a `Rail.Root` it is always rendered.
	 *
	 * @example
	 * ```svelte
	 * <script lang="ts">
	 * 	import { List, Rail, Shell, Sidebar } from 'brutal-diamond';
	 * <\/script>
	 *
	 * <Shell.Root>
	 * 	<Rail.Root value="inbox" label="Sections">
	 * 		<Rail.Item value="inbox" label="Inbox">I</Rail.Item>
	 * 	</Rail.Root>
	 * 	<Sidebar.Root label="Navigation">
	 * 		<Sidebar.Section value="inbox">
	 * 			<List.Root><List.Item href="/inbox">All mail</List.Item></List.Root>
	 * 		</Sidebar.Section>
	 * 	</Sidebar.Root>
	 * </Shell.Root>
	 * ```
	 */
	export type SidebarSectionProps = HTMLAttributes<HTMLDivElement> & {
		/** Value of the `Rail.Item` that shows this section. */
		value: string;
		/** Content of the section: a name, a `List`, groups. */
		children?: Snippet;
	};
</script>

<script lang="ts">
	import { getLayout } from '#lib/primitives/layout/context';

	let { value, class: className, children, ...rest }: SidebarSectionProps = $props();

	const layout = getLayout('Sidebar.Section');
	const shown = $derived(!layout.hasRail || layout.section === value);
</script>

{#if shown}
	<div {...rest} class={['section', className]} data-value={value}>
		{@render children?.()}
	</div>
{/if}

<style>
	@layer bd.components {
		.section {
			display: flex;
			flex-direction: column;
			gap: var(--layout-gap);
		}
	}
</style>
