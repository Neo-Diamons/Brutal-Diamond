<script lang="ts" module>
	import type { Snippet } from 'svelte';
	import type { HTMLAttributes } from 'svelte/elements';

	/**
	 * Panel shown while its `Tabs.Tab` is selected. Unstyled.
	 * Only rendered while selected, so inputs and scroll reset on every switch;
	 * keep such state in the parent.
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
	export type TabsPanelProps = Omit<HTMLAttributes<HTMLDivElement>, 'role'> & {
		/** Value of the `Tabs.Tab` controlling this panel. */
		value: string;
		/** Content of the panel. */
		children?: Snippet;
	};
</script>

<script lang="ts">
	import { getTabs } from './context';

	let { value, class: className, children, ...rest }: TabsPanelProps = $props();

	const tabs = getTabs('TabPanel');
</script>

<div
	role="tabpanel"
	id={tabs.panelId(value)}
	aria-labelledby={tabs.tabId(value)}
	hidden={tabs.value !== value}
	tabindex="0"
	class={['tabpanel', className]}
	{...rest}
>
	{#if tabs.value === value}
		{@render children?.()}
	{/if}
</div>

<style>
	@layer bd.components {
		.tabpanel:focus-visible {
			outline: var(--tabs-panel-focus-outline);
			outline-offset: var(--tabs-panel-focus-offset);
			box-shadow: var(--tabs-panel-focus-shadow);
		}

		.tabpanel:focus-visible:has(> :global([data-focus-surface])) {
			outline: var(--outline-hidden);
			outline-offset: var(--outline-hidden-offset);
			box-shadow: none;
		}

		.tabpanel[hidden] {
			display: none;
		}

		.tabpanel:not([hidden]) {
			animation: bd-tabpanel-in var(--duration-state) ease;
		}

		@keyframes bd-tabpanel-in {
			from {
				opacity: 0;
				transform: translateY(var(--space-2));
			}
		}
	}
</style>
