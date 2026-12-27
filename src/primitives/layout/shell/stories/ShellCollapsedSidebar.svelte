<script lang="ts">
	import { Shell } from '#lib/primitives/layout/shell/index';

	import { Rail } from '#lib/primitives/layout/rail';
	import { Sidebar } from '#lib/primitives/layout/sidebar';
	import { Badge, type BadgeVariant } from '#lib/primitives/badge';
	import { Button } from '#lib/primitives/button';
	import { Card } from '#lib/primitives/card';
	import { List } from '#lib/primitives/list';
	import { Notice } from '#lib/primitives/notice';
	import { Caption, H1, H2 } from '#lib/primitives/typography';

	import type { Component } from 'svelte';
	import CalendarBlankIcon from 'phosphor-svelte/lib/CalendarBlankIcon';
	import ChatCircleIcon from 'phosphor-svelte/lib/ChatCircleIcon';
	import ListChecksIcon from 'phosphor-svelte/lib/ListChecksIcon';
	import PlusIcon from 'phosphor-svelte/lib/PlusIcon';
	import PulseIcon from 'phosphor-svelte/lib/PulseIcon';
	import RocketLaunchIcon from 'phosphor-svelte/lib/RocketLaunchIcon';
	import WarningIcon from 'phosphor-svelte/lib/WarningIcon';
	import XCircleIcon from 'phosphor-svelte/lib/XCircleIcon';
	import SquaresFourIcon from 'phosphor-svelte/lib/SquaresFourIcon';
	import FolderIcon from 'phosphor-svelte/lib/FolderIcon';

	let section = $state('overview');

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
			<Rail.Item value="overview" label="Overview">
				<SquaresFourIcon weight="bold" aria-hidden="true" />
			</Rail.Item>
			<Rail.Item value="projects" label="Projects">
				<FolderIcon weight="bold" aria-hidden="true" />
			</Rail.Item>
		</Rail.Root>
		<Sidebar.Root label="Navigation" open={false}>
			<Sidebar.Content>
				<Sidebar.Section value="overview">
					<List.Root variant="secondary">
						<List.Item href="#dashboard" active>Dashboard</List.Item>
						<List.Item href="#activity">Activity</List.Item>
					</List.Root>
				</Sidebar.Section>
				<Sidebar.Section value="projects">
					<List.Root variant="secondary">
						<List.Item href="#checkout">Checkout redesign</List.Item>
					</List.Root>
				</Sidebar.Section>
			</Sidebar.Content>
		</Sidebar.Root>
		<Shell.Main>
			{@render dashboard()}
		</Shell.Main>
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
		.stats {
			display: grid;
			grid-template-columns: repeat(auto-fit, minmax(var(--width-card-min), 1fr));
			gap: var(--gap-lg);
		}
	}
</style>
