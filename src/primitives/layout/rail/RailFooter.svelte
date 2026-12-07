<script lang="ts" module>
	import type { Snippet } from 'svelte';
	import type { HTMLAttributes } from 'svelte/elements';

	/**
	 * Props of `Rail.Footer`, the entries pinned to the bottom of a rail, such as the settings and
	 * the user. Also accepts any `<li>` attribute.
	 *
	 * @example
	 * ```svelte
	 * <script lang="ts">
	 * 	import { Rail, Shell } from 'brutal-diamond';
	 * <\/script>
	 *
	 * <Shell.Root>
	 * 	<Rail.Root label="Sections">
	 * 		<Rail.Item value="inbox" label="Inbox">Inbox icon</Rail.Item>
	 * 		<Rail.Footer>
	 * 			<Rail.Item href="/settings" label="Settings">Settings icon</Rail.Item>
	 * 		</Rail.Footer>
	 * 	</Rail.Root>
	 * </Shell.Root>
	 * ```
	 */
	export type RailFooterProps = Omit<HTMLAttributes<HTMLLIElement>, 'children'> & {
		/** The `Rail.Item`s to pin at the bottom. */
		children?: Snippet;
	};
</script>

<script lang="ts">
	let { class: className, children, ...rest }: RailFooterProps = $props();
</script>

<li {...rest} class={['footer', className]}>
	<ul class="items" role="list">
		{@render children?.()}
	</ul>
</li>

<style>
	@layer bd.components {
		.footer {
			margin-top: auto;
			padding-top: var(--layout-gap);
		}

		.items {
			display: flex;
			flex-direction: column;
			align-items: center;
			gap: var(--layout-gap);
			margin: 0;
			padding: 0;
			list-style: none;
		}
	}
</style>
