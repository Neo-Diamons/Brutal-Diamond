<script lang="ts">
	import { Card } from '#lib/primitives/card';
	import { Shell } from '#lib/primitives/layout';
	import { Table } from '#lib/primitives/table';
	import { Tabs } from '#lib/primitives/tabs';
	import NarrowProbe from './NarrowProbe.test.svelte';

	let { width }: { width: string } = $props();
</script>

<div style:width>
	<Card.Root><NarrowProbe name="Card" /></Card.Root>
	<Table.Root>
		{#snippet children({ narrow })}
			<caption>
				<NarrowProbe name="Table" />
				<output aria-label="Table argument">{narrow ? 'narrow' : 'wide'}</output>
			</caption>
		{/snippet}
	</Table.Root>
	<Tabs.Root value="a">
		{#snippet children({ narrow })}
			<NarrowProbe name="Tabs" />
			<output aria-label="Tabs argument">{narrow ? 'narrow' : 'wide'}</output>
		{/snippet}
	</Tabs.Root>
	<Shell.Root>
		{#snippet children({ narrow })}
			<NarrowProbe name="Shell" />
			<output aria-label="Shell argument">{narrow ? 'narrow' : 'wide'}</output>
		{/snippet}
	</Shell.Root>
</div>
