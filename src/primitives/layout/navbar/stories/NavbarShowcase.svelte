<script lang="ts">
	import type { ComponentProps } from 'svelte';
	import Avatar from '#lib/primitives/avatar/Avatar.svelte';
	import { Card } from '#lib/primitives/card';
	import Input from '#lib/primitives/form/input/Input.svelte';
	import Switch from '#lib/primitives/form/switch/Switch.svelte';
	import { List } from '#lib/primitives/list';
	import Progress from '#lib/primitives/progress/Progress.svelte';
	import { H1 } from '#lib/primitives/typography';
	import ChatCircleIcon from 'phosphor-svelte/lib/ChatCircleIcon';
	import GearIcon from 'phosphor-svelte/lib/GearIcon';
	import HouseIcon from 'phosphor-svelte/lib/HouseIcon';
	import MagnifyingGlassIcon from 'phosphor-svelte/lib/MagnifyingGlassIcon';
	import { Navbar } from '#lib/primitives/layout/navbar/index';

	let args: ComponentProps<typeof Navbar.Root> = $props();

	let value = $state('home');

	let query = $state('');

	let push = $state(true);

	let digest = $state(false);

	const projects = ['Checkout redesign', 'Design system', 'Mobile app', 'Billing API'];

	const found = $derived(
		projects.filter((project) => project.toLowerCase().includes(query.trim().toLowerCase()))
	);

	const messages = [
		{ from: 'Ada Lovelace', text: 'The build is green again.' },
		{ from: 'Grace Hopper', text: 'Can you review my branch?' },
		{ from: 'Alan Turing', text: 'Lunch at noon?' }
	];

	const titles: Record<string, string> = {
		home: 'Today',
		search: 'Discover',
		inbox: 'Messages',
		settings: 'Preferences'
	};
</script>

<div style="display: flex; flex-direction: column; min-height: var(--navbar-story-height, 100vh)">
	<div class="page">
		<H1>{titles[value]}</H1>
		{#if value === 'home'}
			<Card.Root>
				<Card.Content>
					<Progress label="Sprint" value={72} showValue />
				</Card.Content>
			</Card.Root>
			<List.Root variant="secondary">
				<List.Item badge="LIVE" description="2 minutes ago">Production deploy</List.Item>
				<List.Item badge="FAIL" description="1 hour ago">Build #4821</List.Item>
				<List.Item description="Yesterday">Design review</List.Item>
			</List.Root>
		{:else if value === 'search'}
			<Input label="Find a project" type="search" placeholder="Checkout" bind:value={query} />
			<List.Root variant="secondary">
				{#each found as project (project)}
					<List.Item>{project}</List.Item>
				{/each}
			</List.Root>
		{:else if value === 'inbox'}
			{#each messages as message (message.from)}
				<Card.Root>
					<Card.Content>
						<div class="message">
							<Avatar name={message.from} alt="" size="sm" />
							<div>
								<strong>{message.from}</strong>
								<div>{message.text}</div>
							</div>
						</div>
					</Card.Content>
				</Card.Root>
			{/each}
		{:else}
			<Switch label="Push notifications" bind:checked={push} />
			<Switch label="Weekly digest" bind:checked={digest} />
		{/if}
	</div>

	<Navbar.Root {...args} bind:value>
		<Navbar.Item href="#home" value="home">
			{#snippet icon()}<HouseIcon />{/snippet}
			Home
		</Navbar.Item>
		<Navbar.Item href="#search" value="search">
			{#snippet icon()}<MagnifyingGlassIcon />{/snippet}
			Search
		</Navbar.Item>
		<Navbar.Item href="#inbox" value="inbox">
			{#snippet icon()}<ChatCircleIcon />{/snippet}
			Inbox
		</Navbar.Item>
		<Navbar.Item href="#settings" value="settings">
			{#snippet icon()}<GearIcon />{/snippet}
			Settings
		</Navbar.Item>
	</Navbar.Root>
</div>

<style>
	.page {
		flex: 1;
		display: flex;
		flex-direction: column;
		gap: var(--gap-lg);
		padding: var(--space-6);
	}

	.message {
		display: flex;
		align-items: center;
		gap: var(--gap-md);
	}
</style>
