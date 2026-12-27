<script lang="ts">
	import Tabs from '#lib/primitives/tabs/TabsRoot.svelte';
	import TabList from '#lib/primitives/tabs/TabsList.svelte';
	import Tab from '#lib/primitives/tabs/TabsTab.svelte';
	import TabPanel from '#lib/primitives/tabs/TabsPanel.svelte';

	import { P } from '#lib/primitives/typography';
</script>

<div style="display: flex; flex-direction: column; gap: var(--gap-lg); width: 32rem">
	<Tabs value="inbox">
		<TabList aria-label="Primary">
			<Tab value="inbox">Inbox</Tab>
			<Tab value="projects">Projects</Tab>
			<Tab value="archive" disabled>Archive</Tab>
		</TabList>
		<TabPanel value="inbox"><P>Primary: 3 unread messages.</P></TabPanel>
		<TabPanel value="projects"><P>Primary: 5 active projects.</P></TabPanel>
	</Tabs>
	<Tabs value="inbox" variant="secondary">
		<TabList aria-label="Secondary">
			<Tab value="inbox">Inbox</Tab>
			<Tab value="projects">Projects</Tab>
			<Tab value="archive" disabled>Archive</Tab>
		</TabList>
		<TabPanel value="inbox"><P>Secondary: 3 unread messages.</P></TabPanel>
		<TabPanel value="projects"><P>Secondary: 5 active projects.</P></TabPanel>
	</Tabs>
</div>
