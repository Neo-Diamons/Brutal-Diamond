<script lang="ts" module>
	import type { Snippet } from 'svelte';
	import type { HTMLButtonAttributes } from 'svelte/elements';

	/**
	 * Button that selects the `Tabs.Panel` sharing its `value`.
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
	export type TabsTabProps = Omit<
		HTMLButtonAttributes,
		'value' | 'role' | 'id' | 'tabindex' | 'aria-selected' | 'aria-controls'
	> & {
		/** Unique value, matching the `value` of its `Tabs.Panel`. */
		value: string;
		/** Label of the tab. */
		children?: Snippet;
	};
</script>

<script lang="ts">
	import { Button } from '#lib/primitives/button';
	import { getTabs } from './context';

	let {
		value,
		disabled,
		class: className,
		style,
		children,
		onclick,
		...rest
	}: TabsTabProps = $props();

	const tabs = getTabs('Tab');
	const selected = $derived(tabs.value === value);

	$effect(() =>
		tabs.register({
			value,
			get disabled() {
				return !!disabled;
			}
		})
	);

	function select(event: Parameters<NonNullable<TabsTabProps['onclick']>>[0]) {
		tabs.select(value);
		onclick?.(event);
	}
</script>

<Button
	{...rest}
	data-part="tab"
	role="tab"
	id={tabs.tabId(value)}
	data-value={value}
	variant={selected ? tabs.variant : 'outline'}
	{disabled}
	class={['tab', className]}
	{style}
	aria-selected={selected}
	aria-controls={tabs.panelId(value)}
	tabindex={selected ? 0 : -1}
	onclick={select}
>
	{@render children?.()}
</Button>

<style>
	@layer bd.components {
		:global(.btn.tab) {
			--border-outline: var(--tabs-border);
		}
	}
</style>
