<script lang="ts">
	import { Tabs } from '#lib/primitives/tabs';

	let values = $state(['a', 'b']);
</script>

<button onclick={() => (values = ['b', 'c'])}>Shift</button>
<Tabs.Root value="b">
	<Tabs.List>
		{#each values as value, index (index)}
			<Tabs.Tab {value}>{value}</Tabs.Tab>
		{/each}
	</Tabs.List>
</Tabs.Root>
