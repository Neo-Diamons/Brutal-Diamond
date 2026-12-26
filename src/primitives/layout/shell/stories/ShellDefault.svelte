<script lang="ts">
	import type { Component } from 'svelte';
	import { Shell } from '#lib/primitives/layout/shell/index';
	import { Navbar } from '#lib/primitives/layout/navbar';
	import { Rail } from '#lib/primitives/layout/rail';
	import { Sidebar } from '#lib/primitives/layout/sidebar';
	import { Badge, type BadgeVariant } from '#lib/primitives/badge';
	import { Button } from '#lib/primitives/button';
	import { Card } from '#lib/primitives/card';
	import { Input, Switch } from '#lib/primitives/form';
	import { List } from '#lib/primitives/list';
	import { Notice } from '#lib/primitives/notice';
	import { Caption, H1, H2 } from '#lib/primitives/typography';
	import CalendarBlankIcon from 'phosphor-svelte/lib/CalendarBlankIcon';
	import ChatCircleIcon from 'phosphor-svelte/lib/ChatCircleIcon';
	import ListChecksIcon from 'phosphor-svelte/lib/ListChecksIcon';
	import PlusIcon from 'phosphor-svelte/lib/PlusIcon';
	import PulseIcon from 'phosphor-svelte/lib/PulseIcon';
	import RocketLaunchIcon from 'phosphor-svelte/lib/RocketLaunchIcon';
	import WarningIcon from 'phosphor-svelte/lib/WarningIcon';
	import XCircleIcon from 'phosphor-svelte/lib/XCircleIcon';
	import SquaresFourIcon from 'phosphor-svelte/lib/SquaresFourIcon';
	import GearIcon from 'phosphor-svelte/lib/GearIcon';
	import MagnifyingGlassIcon from 'phosphor-svelte/lib/MagnifyingGlassIcon';
	import FolderIcon from 'phosphor-svelte/lib/FolderIcon';

	let section = $state('overview');

	let navOpen = $state(true);

	function pick(next: string): void {
		navOpen = !(navOpen && section === next);
		section = next;
	}

	let page = $state<'dashboard' | 'settings'>('dashboard');

	let emailAlerts = $state(true);

	let weeklyDigest = $state(false);

	let compactLists = $state(false);

	const goTo = (next: 'dashboard' | 'settings') => (event: MouseEvent) => {
		event.preventDefault();
		page = next;
	};

	let query = $state('');

	const stats: {
		icon: Component;
		label: string;
		value: string;
		trend: string;
		variant: BadgeVariant;
	}[] = [
		{
			icon: ListChecksIcon,
			label: 'Open tasks',
			value: '24',
			trend: '+3 this week',
			variant: 'primary'
		},
		{
			icon: RocketLaunchIcon,
			label: 'Deployments',
			value: '128',
			trend: '2 failed this week',
			variant: 'destructive'
		},
		{ icon: PulseIcon, label: 'Uptime', value: '99.9%', trend: 'Last 30 days', variant: 'outline' }
	];

	const activity: { icon: Component; title: string; badge: string; when: string }[] = [
		{
			icon: RocketLaunchIcon,
			title: 'Deployed Checkout redesign to Production',
			badge: 'DEPLOY',
			when: '2 minutes ago'
		},
		{
			icon: ChatCircleIcon,
			title: 'Ada commented on "Checkout redesign"',
			badge: 'NOTE',
			when: '1 hour ago'
		},
		{
			icon: XCircleIcon,
			title: 'Build failed on Login fixes',
			badge: 'FAIL',
			when: '3 hours ago'
		},
		{
			icon: CalendarBlankIcon,
			title: 'Mobile app review scheduled for Friday',
			badge: 'MEET',
			when: 'Yesterday'
		}
	];
</script>

{#snippet dashboard()}
	<div class="page">
		<div class="page-title">
			<H1>Dashboard</H1>
			<Button>
				<PlusIcon weight="bold" aria-hidden="true" />
				New project
			</Button>
		</div>

		<div class="stats">
			{#each stats as stat (stat.label)}
				<Card.Root>
					<Card.Content>
						<div class="stat-label">
							<stat.icon weight="bold" aria-hidden="true" />
							<Caption>{stat.label}</Caption>
						</div>
						<H2>{stat.value}</H2>
						<Badge variant={stat.variant}>{stat.trend}</Badge>
					</Card.Content>
				</Card.Root>
			{/each}
		</div>

		<Notice>
			<span class="notice-text">
				<WarningIcon weight="bold" aria-hidden="true" />
				Deployments are paused until 18:00 for maintenance.
			</span>
		</Notice>

		<H2>Recent activity</H2>
		<List.Root variant="secondary">
			{#each activity as entry (entry.title)}
				<List.Item badge={entry.badge} description={entry.when}>
					<span class="entry">
						<entry.icon weight="bold" aria-hidden="true" />
						{entry.title}
					</span>
				</List.Item>
			{/each}
		</List.Root>
	</div>
{/snippet}

<div style="height: var(--shell-story-height, 100vh)">
	<Shell.Root>
		<Rail.Root bind:value={section} label="Sections">
			<Rail.Header><Sidebar.Toggle /></Rail.Header>
			<Rail.Item
				href="#dashboard"
				value="overview"
				label="Dashboard"
				active={page === 'dashboard'}
				onclick={goTo('dashboard')}
			>
				<SquaresFourIcon weight="bold" aria-hidden="true" />
			</Rail.Item>
			<Rail.Item value="projects" label="Projects">
				<FolderIcon weight="bold" aria-hidden="true" />
			</Rail.Item>
			<Rail.Item value="deployments" label="Deployments">
				<RocketLaunchIcon weight="bold" aria-hidden="true" />
			</Rail.Item>
			<Rail.Footer>
				<Rail.Item
					href="#settings"
					label="Settings"
					active={page === 'settings'}
					onclick={goTo('settings')}
				>
					<GearIcon weight="bold" aria-hidden="true" />
				</Rail.Item>
			</Rail.Footer>
		</Rail.Root>
		<Sidebar.Root label="Navigation" bind:open={navOpen}>
			<Sidebar.Header>
				<Input type="search" aria-label="Search" placeholder="Search" bind:value={query}>
					{#snippet icon()}<MagnifyingGlassIcon weight="bold" />{/snippet}
				</Input>
			</Sidebar.Header>
			<Sidebar.Content>
				<Sidebar.Section value="overview">
					<Sidebar.Group title="Workspace">
						<List.Root variant="secondary">
							<List.Item
								href="#dashboard"
								active={page === 'dashboard'}
								onclick={goTo('dashboard')}
							>
								Dashboard
							</List.Item>
							<List.Item href="#activity">Activity</List.Item>
							<List.Item href="#reports">Reports</List.Item>
						</List.Root>
					</Sidebar.Group>
					<Sidebar.Group title="Saved views">
						<List.Root variant="secondary">
							<List.Item href="#tasks" badge="24">Open tasks</List.Item>
							<List.Item href="#failed" badge="2">Failed builds</List.Item>
						</List.Root>
					</Sidebar.Group>
				</Sidebar.Section>
				<Sidebar.Section value="projects">
					<Sidebar.Group title="Active">
						<List.Root variant="secondary">
							<List.Item href="#checkout">Checkout redesign</List.Item>
							<List.Item href="#login">Login fixes</List.Item>
							<List.Item href="#mobile">Mobile app</List.Item>
						</List.Root>
					</Sidebar.Group>
					<Sidebar.Group title="Archived" open={false}>
						<List.Root variant="secondary">
							<List.Item href="#legacy">Legacy API</List.Item>
						</List.Root>
					</Sidebar.Group>
				</Sidebar.Section>
				<Sidebar.Section value="deployments">
					<Sidebar.Group title="Environments">
						<List.Root variant="secondary">
							<List.Item href="#production" badge="LIVE">Production</List.Item>
							<List.Item href="#staging">Staging</List.Item>
							<List.Item href="#preview">Preview</List.Item>
						</List.Root>
					</Sidebar.Group>
				</Sidebar.Section>
			</Sidebar.Content>
		</Sidebar.Root>
		<Shell.Main>
			{#if page === 'settings'}
				<div class="page">
					<div class="page-title">
						<H1>Settings</H1>
						<Button variant="outline" onclick={() => (page = 'dashboard')}>
							Back to dashboard
						</Button>
					</div>
					<Card.Root>
						<Card.Header><H2>Notifications</H2></Card.Header>
						<Card.Content>
							<div class="settings">
								<Switch label="Email alerts" bind:checked={emailAlerts} />
								<Switch label="Weekly digest" bind:checked={weeklyDigest} />
								<Switch label="Compact lists" bind:checked={compactLists} />
							</div>
						</Card.Content>
					</Card.Root>
				</div>
			{:else}
				{@render dashboard()}
			{/if}
		</Shell.Main>
		<Navbar.Root label="Quick links">
			<Navbar.Item
				href="#dashboard"
				active={navOpen ? section === 'overview' : page === 'dashboard'}
				onclick={(event) => {
					const here = page === 'dashboard';
					const fromOtherSection = navOpen && section !== 'overview';
					goTo('dashboard')(event);
					if (here && !fromOtherSection) pick('overview');
					else {
						section = 'overview';
						navOpen = false;
					}
				}}
			>
				{#snippet icon()}<SquaresFourIcon weight="bold" />{/snippet}
				Dashboard
			</Navbar.Item>
			<Navbar.Item active={navOpen && section === 'projects'} onclick={() => pick('projects')}>
				{#snippet icon()}<FolderIcon weight="bold" />{/snippet}
				Projects
			</Navbar.Item>
			<Navbar.Item
				active={navOpen && section === 'deployments'}
				onclick={() => pick('deployments')}
			>
				{#snippet icon()}<RocketLaunchIcon weight="bold" />{/snippet}
				Deployments
			</Navbar.Item>
			<Navbar.Item
				href="#settings"
				active={page === 'settings' && !navOpen}
				onclick={(event) => {
					goTo('settings')(event);
					navOpen = false;
				}}
			>
				{#snippet icon()}<GearIcon weight="bold" />{/snippet}
				Settings
			</Navbar.Item>
		</Navbar.Root>
	</Shell.Root>
</div>

<style>
	@layer bd.components {
		.page {
			display: flex;
			flex-direction: column;
			gap: var(--gap-lg);
			max-width: var(--width-container);
			padding: var(--space-9);
		}
		.page-title {
			display: flex;
			align-items: center;
			gap: var(--layout-gap);
		}
		.page-title :global(h1) {
			margin: 0;
		}
		.page-title :global(.btn:not(.icon)) {
			width: auto;
			margin: 0 0 0 auto;
		}
		.stat-label,
		.notice-text,
		.entry {
			display: flex;
			align-items: center;
			gap: var(--gap-sm);
		}
		.settings {
			display: flex;
			flex-direction: column;
			gap: var(--gap-md);
		}
		.stats {
			display: grid;
			grid-template-columns: repeat(auto-fit, minmax(var(--width-card-min), 1fr));
			gap: var(--gap-lg);
		}
	}
</style>
