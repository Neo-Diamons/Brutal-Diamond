<script lang="ts">
	import { Tabs } from '#lib/primitives/tabs';
</script>

<div style="width: 20rem">
	<Tabs.Root value="outer" orientation="vertical" data-testid="outer">
		<Tabs.List>
			<Tabs.Tab value="outer">Outer tab</Tabs.Tab>
		</Tabs.List>
		<Tabs.Panel value="outer">
			<div style="width: 50rem">
				<Tabs.Root value="inner" orientation="vertical" data-testid="inner">
					<Tabs.List aria-label="Inner list">
						<Tabs.Tab value="inner">Inner tab</Tabs.Tab>
					</Tabs.List>
					<Tabs.Panel value="inner">Inner panel</Tabs.Panel>
				</Tabs.Root>
			</div>
		</Tabs.Panel>
	</Tabs.Root>
</div>
