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
	export type TabsRootProps = Omit<HTMLAttributes<HTMLDivElement>, 'children'> & {
		/** Value of the selected tab. Bindable. */
		value?: string;
		/** Layout axis. `'vertical'` puts the list beside the panels, unless the tabs are narrower than `--tabs-breakpoint` (`30rem`), where the list sits above them. Defaults to `'horizontal'`. */
		orientation?: TabsOrientation;
		/** Colour scheme of the selected tab. Defaults to `'primary'`. */
		variant?: TabsVariant;
		/** Whether the component is narrower than `--tabs-breakpoint`. Bindable; the value you pass is the start before the browser measures, which the server cannot. Defaults to `false`. */
		narrow?: boolean;
		/** The `TabList` and the `Tabs.Panel`s. Receives whether the component is narrow. */
		children?: Snippet<[{ narrow: boolean }]>;
	};
</script>

<script lang="ts">
	import { setContext, untrack } from 'svelte';

	import { trackNarrow } from '#lib/utils/narrow/narrow';
	import { provideNarrow } from '#lib/utils/narrow/narrow-context';

	import { TABS, type TabEntry, type TabsContext } from './context';

	let {
		value = $bindable(),
		orientation = 'horizontal',
		variant = 'primary',
		class: className,
		narrow = $bindable(false),
		children,
		...rest
	}: TabsRootProps = $props();

	provideNarrow(() => narrow);
	const measure = trackNarrow('--tabs-breakpoint', (value) => (narrow = value));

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
		get narrow() {
			return narrow;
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

<div
	class={['tabs', className]}
	data-orientation={orientation}
	data-narrow={narrow ? '' : undefined}
	{@attach measure}
	{...rest}
>
	{@render children?.({ narrow })}
</div>

<style>
	@layer bd.components {
		.tabs {
			display: flex;
			flex-direction: column;
			width: 100%;
		}
		.tabs[data-orientation='vertical']:not([data-narrow]) {
			flex-direction: row;
			align-items: stretch;
		}
		.tabs[data-orientation='vertical']:not([data-narrow]) > :global(.tabpanel) {
			flex: 1;
			min-width: 0;
		}
	}
</style>
