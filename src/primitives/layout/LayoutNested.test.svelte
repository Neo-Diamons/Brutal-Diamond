<script lang="ts">
	import { untrack } from 'svelte';
	import { Shell } from './shell';
	import RailRoot from './rail/RailRoot.svelte';
	import RailItem from './rail/RailItem.svelte';
	import SidebarRoot from './sidebar/SidebarRoot.svelte';
	import SidebarContent from './sidebar/SidebarContent.svelte';
	import SidebarSection from './sidebar/SidebarSection.svelte';
	import SidebarToggle from './sidebar/SidebarToggle.svelte';

	let {
		mode = 'nested',
		outerWidth = '64rem',
		innerWidth = '30rem',
		outerStart = true,
		innerStart = false
	}: {
		mode?: 'nested' | 'twin';
		outerWidth?: string;
		innerWidth?: string;
		outerStart?: boolean;
		innerStart?: boolean;
	} = $props();
	let outerOpen = $state(untrack(() => outerStart));
	let innerOpen = $state(untrack(() => innerStart));
</script>

{#if mode === 'nested'}
	<div style="height: 24rem; width: {outerWidth}">
		<Shell.Root data-testid="outer">
			<RailRoot label="Outer rail" value="a">
				<RailItem value="a" label="Outer item">A</RailItem>
			</RailRoot>
			<SidebarRoot label="Outer sidebar" bind:open={outerOpen}>
				<SidebarContent>
					<SidebarSection value="a">Outer content</SidebarSection>
				</SidebarContent>
			</SidebarRoot>
			<Shell.Main>
				<div style="height: 18rem; width: {innerWidth}">
					<Shell.Root data-testid="inner">
						<RailRoot label="Inner rail" value="b">
							<RailItem value="b" label="Inner item">B</RailItem>
						</RailRoot>
						<SidebarRoot label="Inner sidebar" bind:open={innerOpen}>
							<SidebarContent>
								<SidebarSection value="b">Inner content</SidebarSection>
							</SidebarContent>
						</SidebarRoot>
						<Shell.Main>
							<SidebarToggle messages={{ label: 'Toggle inner' }} />
						</Shell.Main>
					</Shell.Root>
				</div>
			</Shell.Main>
		</Shell.Root>
	</div>
	<p data-testid="outer-open">{outerOpen}</p>
	<p data-testid="inner-open">{innerOpen}</p>
{:else}
	<div style="height: 24rem; width: 64rem">
		<Shell.Root data-testid="twin">
			<SidebarRoot label="First sidebar">
				<SidebarContent>First</SidebarContent>
			</SidebarRoot>
			<SidebarRoot label="Second sidebar">
				<SidebarContent>Second</SidebarContent>
			</SidebarRoot>
			<Shell.Main><SidebarToggle /></Shell.Main>
		</Shell.Root>
	</div>
{/if}
