<script lang="ts">
	import type { Component } from 'svelte';
	import { Shell } from '#lib/primitives/layout/shell/index';
	import { Navbar } from '#lib/primitives/layout/navbar';
	import { Rail } from '#lib/primitives/layout/rail';
	import { Sidebar } from '#lib/primitives/layout/sidebar';
	import { Badge, type BadgeVariant } from '#lib/primitives/badge';
	import { Button } from '#lib/primitives/button';
	import { Card } from '#lib/primitives/card';
	import { Checkbox, Input, Switch } from '#lib/primitives/form';
	import { List } from '#lib/primitives/list';
	import { Notice } from '#lib/primitives/notice';
	import { Caption, H1, H2 } from '#lib/primitives/typography';
	import { Avatar } from '#lib/primitives/avatar';
	import Dialog from '#lib/primitives/dialog/Dialog.svelte';
	import Progress from '#lib/primitives/progress/Progress.svelte';
	import Toaster from '#lib/primitives/toast/Toaster.svelte';
	import { toaster } from '#lib/primitives/toast/toaster.svelte';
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

	let projectName = $state('');

	let rollout = $state(50);

	function createProject(): void {
		toaster.push(`${projectName.trim() || 'Untitled project'} created`);
		projectName = '';
	}

	let section = $state('overview');

	let navOpen = $state(true);

	function pick(next: string): void {
		navOpen = !(navOpen && section === next);
		section = next;
	}

	let page = $state('dashboard');

	let narrow = $state(false);

	let emailAlerts = $state(true);

	let weeklyDigest = $state(false);

	let compactLists = $state(false);

	const goTo = (next: string) => (event: MouseEvent) => {
		event.preventDefault();
		page = next;
	};

	const visit = (next: string) => (event: MouseEvent) => {
		goTo(next)(event);
		if (narrow) navOpen = false;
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

	let creating = $state(false);

	type Link = { id: string; label: string; badge?: string };

	const menu: { section: string; title: string; open?: boolean; links: Link[] }[] = [
		{
			section: 'overview',
			title: 'Workspace',
			links: [
				{ id: 'dashboard', label: 'Dashboard' },
				{ id: 'activity', label: 'Activity' },
				{ id: 'reports', label: 'Reports' }
			]
		},
		{
			section: 'overview',
			title: 'Saved views',
			links: [
				{ id: 'tasks', label: 'Open tasks', badge: '24' },
				{ id: 'failed', label: 'Failed builds', badge: '2' }
			]
		},
		{
			section: 'projects',
			title: 'Active',
			links: [
				{ id: 'checkout', label: 'Checkout redesign' },
				{ id: 'login', label: 'Login fixes' },
				{ id: 'mobile', label: 'Mobile app' }
			]
		},
		{
			section: 'projects',
			title: 'Archived',
			open: false,
			links: [{ id: 'legacy', label: 'Legacy API' }]
		},
		{
			section: 'deployments',
			title: 'Environments',
			links: [
				{ id: 'production', label: 'Production', badge: 'LIVE' },
				{ id: 'staging', label: 'Staging' },
				{ id: 'preview', label: 'Preview' }
			]
		}
	];

	const title = $derived(
		menu.flatMap((group) => group.links).find((link) => link.id === page)?.label ?? 'Settings'
	);

	const matches = (link: Link) => link.label.toLowerCase().includes(query.trim().toLowerCase());

	const reports = [
		{ label: 'Sprint goal', value: 72 },
		{ label: 'Test coverage', value: 91 },
		{ label: 'Error budget left', value: 38 }
	];

	const tasks = $state([
		{ label: 'Review the payment step', done: false },
		{ label: 'Write the 2.4 release notes', done: false },
		{ label: 'Update the onboarding screens', done: true }
	]);

	const builds = $state([
		{ name: 'Login fixes #812', reason: 'A session test times out', retried: false },
		{ name: 'Mobile app #377', reason: 'The bundle is over its size limit', retried: false }
	]);

	const projects: Record<string, { progress: number; lead: string; next: string }> = {
		checkout: { progress: 80, lead: 'Ada Lovelace', next: 'Try the payment step on staging' },
		login: { progress: 55, lead: 'Grace Hopper', next: 'Fix the session timeout' },
		mobile: { progress: 30, lead: 'Alan Turing', next: 'Design review on Friday' },
		legacy: { progress: 100, lead: 'Katherine Johnson', next: 'Archived, read only' }
	};

	const environments: Record<string, { version: string; releases: string[] }> = {
		production: { version: 'v2.3.2', releases: ['v2.3.2', 'v2.3.1', 'v2.3.0'] },
		staging: { version: 'v2.4.0', releases: ['v2.4.0', 'v2.4.0-rc.2'] },
		preview: { version: 'v2.5.0-beta', releases: ['v2.5.0-beta'] }
	};
</script>

{#snippet activityList()}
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
{/snippet}

{#snippet view()}
	<div class="page">
		<H1>{title}</H1>
		{#if page === 'activity'}
			{@render activityList()}
		{:else if page === 'reports'}
			<Card.Root>
				<Card.Content>
					<div class="settings">
						{#each reports as report (report.label)}
							<Progress label={report.label} value={report.value} showValue />
						{/each}
					</div>
				</Card.Content>
			</Card.Root>
		{:else if page === 'tasks'}
			<Card.Root>
				<Card.Content>
					<div class="settings">
						{#each tasks as task (task.label)}
							<Checkbox label={task.label} bind:checked={task.done} />
						{/each}
					</div>
				</Card.Content>
			</Card.Root>
		{:else if page === 'failed'}
			{#each builds as build (build.name)}
				<Card.Root>
					<Card.Header><H2>{build.name}</H2></Card.Header>
					<Card.Content>{build.reason}</Card.Content>
					<Card.Footer>
						<Button disabled={build.retried} onclick={() => (build.retried = true)}>
							{build.retried ? 'Queued' : 'Retry'}
						</Button>
					</Card.Footer>
				</Card.Root>
			{/each}
		{:else if projects[page]}
			<Card.Root>
				<Card.Content>
					<div class="settings">
						<Progress label="Progress" value={projects[page].progress} showValue />
						<div class="entry">
							<Avatar name={projects[page].lead} alt="" size="sm" />
							<Caption>Led by {projects[page].lead}</Caption>
						</div>
					</div>
				</Card.Content>
			</Card.Root>
			<Notice>{projects[page].next}</Notice>
		{:else if environments[page]}
			<Card.Root>
				<Card.Header><H2>{environments[page].version}</H2></Card.Header>
				<Card.Content><Badge variant="primary">HEALTHY</Badge></Card.Content>
			</Card.Root>
			<H2>Releases</H2>
			<List.Root variant="secondary">
				{#each environments[page].releases as release (release)}
					<List.Item badge="OK">{release}</List.Item>
				{/each}
			</List.Root>
		{/if}
	</div>
{/snippet}

{#snippet dashboard()}
	<div class="page">
		<div class="page-title">
			<H1>Dashboard</H1>
			<Dialog labelledby="new-project" size="sm" bind:open={creating}>
				{#snippet trigger({ open })}
					<Button onclick={open}>
						<PlusIcon weight="bold" aria-hidden="true" />
						New project
					</Button>
				{/snippet}
				<Card.Root>
					<Card.Header><H2 id="new-project">New project</H2></Card.Header>
					<Card.Content>
						<Input label="Name" placeholder="Landing page" bind:value={projectName} />
					</Card.Content>
					<Card.Footer>
						<Button variant="outline" onclick={() => (creating = false)}>Cancel</Button>
						<Button onclick={() => (createProject(), (creating = false))}>Create</Button>
					</Card.Footer>
				</Card.Root>
			</Dialog>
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

		<Card.Root>
			<Card.Header><H2>Releasing v2.4.0</H2></Card.Header>
			<Card.Content>
				<div class="settings">
					<Progress label="Rolling out to servers" value={rollout} showValue />
					<div class="entry">
						<Avatar name="Ada Lovelace" alt="" size="sm" />
						<Caption>Started by Ada Lovelace</Caption>
					</div>
				</div>
			</Card.Content>
			<Card.Footer>
				<Button variant="outline" onclick={() => (rollout = 0)}>Roll back</Button>
				<Button disabled={rollout === 100} onclick={() => (rollout = Math.min(100, rollout + 25))}>
					Promote
				</Button>
			</Card.Footer>
		</Card.Root>

		<H2>Recent activity</H2>
		{@render activityList()}
	</div>
{/snippet}

<Toaster />

<div style="height: var(--shell-story-height, 100vh)">
	<Shell.Root bind:narrow>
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
				{#each ['overview', 'projects', 'deployments'] as name (name)}
					<Sidebar.Section value={name}>
						{#each menu.filter((group) => group.section === name) as group (group.title)}
							<Sidebar.Group title={group.title} open={group.open ?? true}>
								<List.Root variant="secondary">
									{#each group.links.filter(matches) as link (link.id)}
										<List.Item
											href="#{link.id}"
											badge={link.badge}
											active={page === link.id}
											onclick={visit(link.id)}
										>
											{link.label}
										</List.Item>
									{/each}
								</List.Root>
							</Sidebar.Group>
						{/each}
					</Sidebar.Section>
				{/each}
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
			{:else if page === 'dashboard'}
				{@render dashboard()}
			{:else}
				{@render view()}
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
