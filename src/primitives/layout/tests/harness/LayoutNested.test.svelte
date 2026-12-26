<script lang="ts">
	import { untrack } from 'svelte';
	import { Shell } from '#lib/primitives/layout/shell';
	import RailRoot from '#lib/primitives/layout/rail/RailRoot.svelte';
	import RailItem from '#lib/primitives/layout/rail/RailItem.svelte';
	import SidebarRoot from '#lib/primitives/layout/sidebar/SidebarRoot.svelte';
	import SidebarContent from '#lib/primitives/layout/sidebar/SidebarContent.svelte';
	import SidebarSection from '#lib/primitives/layout/sidebar/SidebarSection.svelte';
	import SidebarToggle from '#lib/primitives/layout/sidebar/SidebarToggle.svelte';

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
