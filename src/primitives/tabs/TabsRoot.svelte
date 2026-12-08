<script lang="ts" module>
	import type { Snippet } from 'svelte';
	import type { HTMLAttributes } from 'svelte/elements';

	/** Layout axis of a set of tabs. */
	export type TabsOrientation = 'horizontal' | 'vertical';

	/** Colour scheme of the selected tab. */
	export type TabsVariant = 'primary' | 'secondary';

	/**
	 * Root of a set of tabs; owns the selected value.
	 *
	 * @example
	 * ```svelte
	 * <script lang="ts">
	 * 	import { Tabs } from 'brutal-diamond';
	 *
	 * 	let value = $state('account');
	 * <\/script>
	 *
	 * <Tabs.Root bind:value orientation="horizontal" variant="secondary">
	 * 	<Tabs.List aria-label="Settings">
	 * 		<Tabs.Tab value="account">Account</Tabs.Tab>
	 * 		<Tabs.Tab value="billing">Billing</Tabs.Tab>
	 * 	</Tabs.List>
	 * 	<Tabs.Panel value="account">Account settings.</Tabs.Panel>
	 * 	<Tabs.Panel value="billing">Billing settings.</Tabs.Panel>
	 * </Tabs.Root>
	 * ```
	 */
	export type TabsRootProps = HTMLAttributes<HTMLDivElement> & {
		/** Value of the selected tab. Bindable. */
		value?: string;
		/** Layout axis. `'vertical'` puts the list beside the panels. Defaults to `'horizontal'`. */
		orientation?: TabsOrientation;
		/** Colour scheme of the selected tab. Defaults to `'primary'`. */
		variant?: TabsVariant;
		/** The `TabList` and the `Tabs.Panel`s. */
		children?: Snippet;
	};
</script>

<script lang="ts">
	import { setContext, untrack } from 'svelte';

	import { TABS, type TabEntry, type TabsContext } from './context';

	let {
		value = $bindable(),
		orientation = 'horizontal',
		variant = 'primary',
		class: className,
		children,
		...rest
	}: TabsRootProps = $props();

	const id = $props.id();
	let tabs = $state.raw<readonly TabEntry[]>([]);

	function register(tab: TabEntry) {
		untrack(() => {
			tabs = [...tabs, tab];
		});

		return function unregister() {
			tabs = tabs.filter((other) => other !== tab);
		};
	}

	$effect(() => {
		const keys = tabs.map((tab) => tab.value);
		for (const key of new Set(keys.filter((one, index) => keys.indexOf(one) !== index))) {
			console.warn(`Tabs: duplicate Tab value "${key}"; ids will collide.`);
		}
	});

	function select(next: string) {
		value = next;
	}

	function tabId(key: string) {
		return `${id}-tab-${encodeURIComponent(key)}`;
	}

	function panelId(key: string) {
		return `${id}-panel-${encodeURIComponent(key)}`;
	}

	setContext<TabsContext>(TABS, {
		get value() {
			return value;
		},
		get orientation() {
			return orientation;
		},
		get variant() {
			return variant;
		},
		get tabs() {
			return tabs;
		},
		register,
		select,
		tabId,
		panelId
	});
</script>

<div class={['tabs', className]} data-orientation={orientation} {...rest}>
	{@render children?.()}
</div>

<style>
	@layer bd.components {
		.tabs {
			display: flex;
			flex-direction: column;
			width: 100%;
		}
		.tabs[data-orientation='vertical'] {
			flex-direction: row;
			align-items: stretch;
		}
		.tabs[data-orientation='vertical'] > :global(.tabpanel) {
			flex: 1;
			min-width: 0;
		}
	}
</style>
