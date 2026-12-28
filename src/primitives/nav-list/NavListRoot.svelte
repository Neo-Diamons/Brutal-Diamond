<script lang="ts" module>
	import type { Snippet } from 'svelte';
	import type { HTMLAttributes } from 'svelte/elements';

	/**
	 * Props of `NavList.Root`, the rows of a settings or "more" screen, gathered in groups and
	 * rendered as a `<nav>`. Also accepts any `<nav>` attribute.
	 *
	 * @example
	 * ```svelte
	 * <script lang="ts">
	 * 	import { NavList } from 'brutal-diamond';
	 * <\/script>
	 *
	 * <NavList.Root label="Settings">
	 * 	<NavList.Group title="Account">
	 * 		<NavList.Item href="/profile" description="Name and photo">Profile</NavList.Item>
	 * 		<NavList.Item href="/language" value="English">Language</NavList.Item>
	 * 	</NavList.Group>
	 * 	<NavList.Group footer="You can sign back in at any time.">
	 * 		<NavList.Item onclick={() => console.log('signed out')}>Sign out</NavList.Item>
	 * 	</NavList.Group>
	 * </NavList.Root>
	 * ```
	 */
	export type NavListRootProps = HTMLAttributes<HTMLElement> & {
		/** Accessible name of the navigation landmark. */
		label?: string;
		/** The `NavList.Group`s. */
		children?: Snippet;
	};
</script>

<script lang="ts">
	let { label, class: className, children, ...rest }: NavListRootProps = $props();
</script>

<nav class={['nav-list', className]} aria-label={label} {...rest}>
	{@render children?.()}
</nav>

<style>
	@layer bd.components {
		.nav-list {
			display: flex;
			flex-direction: column;
			width: 100%;
			min-width: 0;
			gap: var(--gap-lg);
		}
	}
</style>
