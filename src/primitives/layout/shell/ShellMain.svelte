<script lang="ts" module>
	import type { Snippet } from 'svelte';
	import type { HTMLAttributes } from 'svelte/elements';

	/**
	 * Props of `Shell.Main`, the `<main>` content area, which scrolls on its own. Also accepts any
	 * `<main>` attribute.
	 *
	 * @example
	 * ```svelte
	 * <script lang="ts">
	 * 	import { Shell, Sidebar } from 'brutal-diamond';
	 * <\/script>
	 *
	 * <Shell.Root>
	 * 	<Shell.Main>
	 * 		<Sidebar.Toggle />
	 * 		<p>Page content.</p>
	 * 	</Shell.Main>
	 * </Shell.Root>
	 * ```
	 */
	export type ShellMainProps = HTMLAttributes<HTMLElement> & {
		/** Page content. */
		children?: Snippet;
	};
</script>

<script lang="ts">
	import { getLayout } from '#lib/primitives/layout/context';

	let { class: className, children, ...rest }: ShellMainProps = $props();

	const layout = getLayout('Shell.Main');
</script>

<main class={['main', className]} inert={layout.floating || undefined} {...rest}>
	{@render children?.()}
</main>

<style>
	@layer bd.components {
		.main {
			grid-column: 3;
			min-width: 0;
			min-height: 0;
			overflow: auto;
			isolation: isolate;
			background: var(--layout-main-bg);
		}
	}
</style>
