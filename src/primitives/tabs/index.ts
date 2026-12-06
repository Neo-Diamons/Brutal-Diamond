import TabsRoot from './TabsRoot.svelte';
import TabsList from './TabsList.svelte';
import TabsTab from './TabsTab.svelte';
import TabsPanel from './TabsPanel.svelte';

/** Parts of a tab set: `Tabs.Root`, `Tabs.List`, `Tabs.Tab` and `Tabs.Panel`. */
export const Tabs = {
	Root: TabsRoot,
	List: TabsList,
	Tab: TabsTab,
	Panel: TabsPanel
};

export type { TabsRootProps, TabsOrientation, TabsVariant } from './TabsRoot.svelte';
export type { TabsListProps } from './TabsList.svelte';
export type { TabsTabProps } from './TabsTab.svelte';
export type { TabsPanelProps } from './TabsPanel.svelte';
