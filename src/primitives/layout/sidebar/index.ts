import SidebarRoot from './SidebarRoot.svelte';
import SidebarHeader from './SidebarHeader.svelte';
import SidebarContent from './SidebarContent.svelte';
import SidebarSection from './SidebarSection.svelte';
import SidebarGroup from './SidebarGroup.svelte';
import SidebarToggle from './SidebarToggle.svelte';
import SidebarFooter from './SidebarFooter.svelte';

/**
 * Parts of a sidebar: `Sidebar.Root`, `Sidebar.Header`, `Sidebar.Content`, `Sidebar.Section`,
 * `Sidebar.Group`, `Sidebar.Toggle` and `Sidebar.Footer`.
 */
export const Sidebar = {
	Root: SidebarRoot,
	Header: SidebarHeader,
	Content: SidebarContent,
	Section: SidebarSection,
	Group: SidebarGroup,
	Toggle: SidebarToggle,
	Footer: SidebarFooter
};

export type { SidebarRootProps } from './SidebarRoot.svelte';
export type { SidebarHeaderProps } from './SidebarHeader.svelte';
export type { SidebarContentProps } from './SidebarContent.svelte';
export type { SidebarSectionProps } from './SidebarSection.svelte';
export type { SidebarGroupProps } from './SidebarGroup.svelte';
export type { SidebarToggleProps } from './SidebarToggle.svelte';
export type { SidebarFooterProps } from './SidebarFooter.svelte';
