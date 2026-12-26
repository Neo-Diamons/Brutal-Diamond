<script lang="ts" module>
	import type { Snippet } from 'svelte';
	import type { HTMLAttributes } from 'svelte/elements';

	/**
	 * Row of `Tabs.Tab`s. Arrow keys move the selection (left/right, or up/down when vertical);
	 * `Home`/`End` jump to the ends.
	 *
	 * @example
	 * ```svelte
	 * <script lang="ts">
	 * 	import { Tabs } from 'brutal-diamond';
	 * <\/script>
	 *
	 * <Tabs.Root value="account">
	 * 	<Tabs.List aria-label="Settings">
	 * 		<Tabs.Tab value="account">Account</Tabs.Tab>
	 * 		<Tabs.Tab value="billing" disabled>Billing</Tabs.Tab>
	 * 	</Tabs.List>
	 * 	<Tabs.Panel value="account">Account settings.</Tabs.Panel>
	 * 	<Tabs.Panel value="billing">Billing settings.</Tabs.Panel>
	 * </Tabs.Root>
	 * ```
	 */
	export type TabsListProps = Omit<HTMLAttributes<HTMLDivElement>, 'role'> & {
		/** The `Tabs.Tab`s. */
		children?: Snippet;
	};
</script>

<script lang="ts">
	import { moveFocus } from '#lib/utils/keyboard/keys';
	import { getTabs } from './context';

	let { class: className, children, onkeydown, ...rest }: TabsListProps = $props();

	const tabs = getTabs('TabList');
	let list: HTMLDivElement;

	function enabledTabs(root: HTMLElement) {
		return [...root.querySelectorAll<HTMLElement>('[role="tab"]:not(:disabled)')];
	}

	$effect(() => {
		const usable = tabs.tabs.filter((tab) => !tab.disabled).map((tab) => tab.value);
		if (tabs.value !== undefined && usable.includes(tabs.value)) return;
		const first = enabledTabs(list)[0]?.dataset.value;
		if (first !== undefined) tabs.select(first);
	});

	function handleKeydown(event: Parameters<NonNullable<TabsListProps['onkeydown']>>[0]) {
		onkeydown?.(event);
		if (event.defaultPrevented) return;

		const current = (event.target as Element).closest('[role="tab"]');
		const enabled = enabledTabs(event.currentTarget);
		const index = current ? enabled.indexOf(current as HTMLElement) : -1;
		if (index === -1) return;

		const rtl = getComputedStyle(event.currentTarget).direction === 'rtl';
		moveFocus(event, enabled, index, { orientation: tabs.orientation, rtl })?.click();
	}
</script>

<div
	{...rest}
	bind:this={list}
	role="tablist"
	aria-orientation={tabs.orientation}
	data-part="tab-list"
	class={['tablist', { narrow: tabs.narrow }, className]}
	onkeydown={handleKeydown}
>
	{@render children?.()}
</div>

<style>
	@layer bd.components {
		.tablist {
			display: flex;
			flex-wrap: wrap;
			gap: var(--tabs-list-gap, var(--gap-md));
			width: var(--tabs-list-width, auto);
			max-width: 100%;
			padding: var(--tabs-list-padding, 0 0 var(--gap-md));
			margin-bottom: var(--tabs-list-margin, 0);
			background: var(--tabs-list-bg, transparent);
			border-radius: var(--tabs-list-radius, 0);
		}
		.tablist[aria-orientation='vertical']:not(.narrow) {
			flex-direction: column;
			flex-wrap: nowrap;
			padding-block: var(--tabs-list-padding, 0);
			padding-inline: var(--tabs-list-padding, 0 var(--gap-md));
		}
		.tablist > :global(.btn) {
			width: auto;
		}
		.tablist :global(.btn.tab[aria-selected='true']) {
			transform: none;
		}
	}
</style>
