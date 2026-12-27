<script lang="ts">
	import Progress from '#lib/primitives/progress/Progress.svelte';
	import Switch from '#lib/primitives/form/switch/Switch.svelte';
	import Tabs from '#lib/primitives/tabs/TabsRoot.svelte';
	import TabList from '#lib/primitives/tabs/TabsList.svelte';
	import Tab from '#lib/primitives/tabs/TabsTab.svelte';
	import TabPanel from '#lib/primitives/tabs/TabsPanel.svelte';
	import { Card } from '#lib/primitives/card';
	import { List } from '#lib/primitives/list';
	import { P } from '#lib/primitives/typography';
	import { H3 } from '#lib/primitives/typography';

	let tab = $state('overview');
</script>

<Tabs bind:value={tab} style="width: min(32rem, 90vw)">
	<TabList aria-label="Project">
		<Tab value="overview">Overview</Tab>
		<Tab value="deploys">Deploys</Tab>
		<Tab value="settings">Settings</Tab>
		<Tab value="billing" disabled>Billing</Tab>
	</TabList>
	<TabPanel value="overview">
		<Card.Root>
			<Card.Content>
				<H3>Checkout redesign</H3>
				<Progress label="Milestone" value={72} showValue />
				<P>18 of 25 tasks are done.</P>
			</Card.Content>
		</Card.Root>
	</TabPanel>
	<TabPanel value="deploys">
		<List.Root variant="secondary">
			<List.Item badge="LIVE" description="2 minutes ago">Production</List.Item>
			<List.Item description="1 hour ago">Staging</List.Item>
		</List.Root>
	</TabPanel>
	<TabPanel value="settings">
		<Card.Root>
			<Card.Content>
				<Switch label="Deploy on every push" checked />
				<Switch label="Comment on pull requests" />
			</Card.Content>
		</Card.Root>
	</TabPanel>
</Tabs>
