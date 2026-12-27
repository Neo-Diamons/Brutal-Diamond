<script lang="ts">
	import Tabs from '#lib/primitives/tabs/TabsRoot.svelte';
	import TabList from '#lib/primitives/tabs/TabsList.svelte';
	import Tab from '#lib/primitives/tabs/TabsTab.svelte';
	import TabPanel from '#lib/primitives/tabs/TabsPanel.svelte';

	import { Card } from '#lib/primitives/card';
	import { H3, P } from '#lib/primitives/typography';

	import type { ComponentProps } from 'svelte';

	let args: ComponentProps<typeof Tabs> = $props();

	let primary = $state('inbox');
</script>

{#snippet card(title: string, text: string)}
	<Card.Root style="min-height: 12rem">
		<Card.Content>
			<H3>{title}</H3>
			<P>{text}</P>
		</Card.Content>
	</Card.Root>
{/snippet}

{#snippet panels()}
	<TabPanel value="inbox">
		{@render card('Inbox', 'Your inbox: 3 unread messages, last received 2 minutes ago.')}
	</TabPanel>
	<TabPanel value="projects">
		{@render card('Projects', 'Your projects: 5 active, 2 awaiting review.')}
	</TabPanel>
	<TabPanel value="archive">
		{@render card('Archive', 'Your archive: 42 items older than 30 days.')}
	</TabPanel>
{/snippet}

<Tabs {...args} style="width: 32rem; max-width: 100%; margin-inline: auto" bind:value={primary}>
	<TabList aria-label="Sections">
		<Tab value="inbox">Inbox</Tab>
		<Tab value="projects">Projects</Tab>
		<Tab value="archive">Archive</Tab>
	</TabList>
	{@render panels()}
</Tabs>
