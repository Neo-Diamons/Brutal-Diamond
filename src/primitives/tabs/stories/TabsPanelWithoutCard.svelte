<script lang="ts">
	import Tabs from '#lib/primitives/tabs/TabsRoot.svelte';
	import TabList from '#lib/primitives/tabs/TabsList.svelte';
	import Tab from '#lib/primitives/tabs/TabsTab.svelte';
	import TabPanel from '#lib/primitives/tabs/TabsPanel.svelte';

	import { P } from '#lib/primitives/typography';

	import type { ComponentProps } from 'svelte';

	let args: ComponentProps<typeof Tabs> = $props();

	let primary = $state('inbox');
</script>

<Tabs {...args} style="width: 32rem; max-width: 100vw" bind:value={primary}>
	<TabList aria-label="Sections">
		<Tab value="inbox">Inbox</Tab>
		<Tab value="projects">Projects</Tab>
		<Tab value="archive">Archive</Tab>
	</TabList>
	<TabPanel value="inbox">
		<P>Your inbox: 3 unread messages, last received 2 minutes ago.</P>
	</TabPanel>
	<TabPanel value="projects">
		<P>Your projects: 5 active, 2 awaiting review.</P>
	</TabPanel>
	<TabPanel value="archive">
		<P>Your archive: 42 items older than 30 days.</P>
	</TabPanel>
</Tabs>
