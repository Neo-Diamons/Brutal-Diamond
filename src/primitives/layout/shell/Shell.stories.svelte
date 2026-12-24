<script module lang="ts">
	import { defineMeta } from '@storybook/addon-svelte-csf';
	import type { Component } from 'svelte';
	import { expect, userEvent, waitFor, within } from 'storybook/test';

	import { Shell } from './index';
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

	const { Story } = defineMeta({
		title: 'Primitives/Layout/Shell',
		component: Shell.Root,
		parameters: { layout: 'fullscreen' }
	});

	const devices = [
		{ title: 'Desktop', width: '', height: '', className: 'bd-device-desktop' },
		{ title: 'Mobile', width: '834px', height: '1112px', className: 'bd-device-mobile' },
		{ title: 'Phone', width: '390px', height: '844px', className: 'bd-device-phone' }
	];

	const deviceActions = () =>
		devices.map(({ title, width, height, className }) => ({
			title,
			className,
			onClick: () => {
				let block = document.activeElement?.parentElement;
				while (block && !block.querySelector('[id^="story--"][id$="-inner"]')) {
					block = block.parentElement;
				}
				const canvas = block?.querySelector<HTMLElement>('[id^="story--"][id$="-inner"]');
				if (!canvas) return;
				canvas.style.width = width;
				canvas.style.setProperty('--shell-story-height', height);
				canvas.style.maxWidth = '100%';
				canvas.style.marginInline = 'auto';
			}
		}));

	const switchSection = async ({ canvasElement }: { canvasElement: HTMLElement }) => {
		const canvas = within(canvasElement);
		const rail = within(canvas.getByRole('navigation', { name: 'Sections' }));
		const dashboard = rail.getByRole('link', { name: 'Dashboard' });
		const projects = rail.getByRole('button', { name: 'Projects' });
		const settings = rail.getByRole('link', { name: 'Settings' });
		const toggle = canvas.getByRole('button', { name: 'Toggle navigation' });

		await expect(dashboard).toHaveAttribute('aria-current', 'page');
		await expect(dashboard).toHaveAttribute('aria-expanded', 'true');

		await userEvent.click(projects);
		await expect(projects).toHaveAttribute('aria-pressed', 'true');
		await expect(canvas.getByRole('link', { name: 'Checkout redesign' })).toBeVisible();
		await expect(dashboard).toHaveAttribute('aria-current', 'page');
		await expect(dashboard).toHaveAttribute('aria-expanded', 'false');

		await userEvent.click(settings);
		await expect(canvas.getByRole('heading', { name: 'Settings', level: 1 })).toBeVisible();
		await expect(settings).toHaveAttribute('aria-current', 'page');
		await expect(dashboard).not.toHaveAttribute('aria-current');

		await userEvent.click(dashboard);
		await expect(canvas.getByRole('heading', { name: 'Dashboard', level: 1 })).toBeVisible();
		await expect(dashboard).toHaveAttribute('aria-current', 'page');
		await expect(dashboard).toHaveAttribute('aria-expanded', 'true');

		await userEvent.click(toggle);
		await expect(toggle).toHaveAttribute('aria-expanded', 'false');
		await userEvent.click(dashboard);
		await expect(toggle).toHaveAttribute('aria-expanded', 'true');
		await expect(dashboard).toHaveAttribute('aria-expanded', 'true');
		await userEvent.click(dashboard);
		await expect(toggle).toHaveAttribute('aria-expanded', 'false');
		await expect(dashboard).toHaveAttribute('aria-expanded', 'false');

		await onNavbar(canvasElement);
	};

	const onNavbar = async (canvasElement: HTMLElement) => {
		const canvas = within(canvasElement);
		canvasElement.style.width = '390px';

		try {
			const bar = within(await canvas.findByRole('navigation', { name: 'Quick links' }));
			const dashboard = bar.getByRole('link', { name: 'Dashboard' });
			const projects = bar.getByRole('button', { name: 'Projects' });

			await expect(canvas.queryByRole('navigation', { name: 'Sections' })).toBeNull();
			await expect(dashboard).toHaveAttribute('aria-current', 'page');
			await expect(canvas.queryByRole('dialog', { name: 'Navigation' })).toBeNull();

			await userEvent.click(dashboard);
			const open = await canvas.findByRole('dialog', { name: 'Navigation' });
			await expect(open).toBeVisible();

			await userEvent.click(bar.getByRole('link', { name: 'Settings' }));
			await expect(canvas.getByRole('heading', { name: 'Settings', level: 1 })).toBeVisible();
			await expect(open).toHaveAttribute('inert');
			await expect(dashboard).not.toHaveAttribute('aria-current');

			await userEvent.click(dashboard);
			await expect(canvas.getByRole('heading', { name: 'Dashboard', level: 1 })).toBeVisible();
			await waitFor(() => expect(canvas.queryByRole('dialog', { name: 'Navigation' })).toBeNull());

			await userEvent.click(dashboard);
			const sheet = await canvas.findByRole('dialog', { name: 'Navigation' });
			await expect(sheet).toBeVisible();
			await expect(await within(sheet).findByRole('link', { name: 'Activity' })).toBeVisible();

			await userEvent.click(projects);
			await expect(
				await within(sheet).findByRole('link', { name: 'Checkout redesign' })
			).toBeVisible();
			await expect(projects).toHaveAttribute('aria-current', 'true');
			await expect(dashboard).not.toHaveAttribute('aria-current');

			await userEvent.click(dashboard);
			await expect(sheet).toHaveAttribute('inert');
			await userEvent.click(projects);
			await expect(sheet).not.toHaveAttribute('inert');

			await userEvent.keyboard('{Escape}');
			await expect(sheet).toHaveAttribute('inert');
			await expect(projects).toHaveFocus();
			await expect(projects).not.toHaveAttribute('aria-current');
			await expect(dashboard).toHaveAttribute('aria-current', 'page');
		} finally {
			canvasElement.style.width = '';
		}
	};

	const expand = async ({ canvasElement }: { canvasElement: HTMLElement }) => {
		const canvas = within(canvasElement);
		const toggle = canvas.getByRole('button', { name: 'Toggle navigation' });

		await expect(toggle).toHaveAttribute('aria-expanded', 'false');
		await expect(canvas.queryByRole('navigation', { name: 'Navigation' })).toBeNull();
		await userEvent.click(toggle);
		await expect(toggle).toHaveAttribute('aria-expanded', 'true');
		await expect(await canvas.findByRole('navigation', { name: 'Navigation' })).toBeVisible();
	};
</script>

<script lang="ts">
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

<Story
	name="Default"
	play={switchSection}
	parameters={{
		docs: { canvas: { additionalActions: deviceActions() } }
	}}
>
	{#snippet template()}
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
	{/snippet}
</Story>

<Story
	name="Collapsed sidebar"
	play={expand}
	parameters={{
		docs: {
			canvas: { additionalActions: deviceActions() }
		}
	}}
>
	{#snippet template()}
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
	{/snippet}
</Story>

<Story
	name="Without navbar"
	globals={{ viewport: { value: 'phone', isRotated: false } }}
	play={async ({ canvasElement }) => {
		const canvas = within(canvasElement);
		const rail = within(canvas.getByRole('navigation', { name: 'Sections' }));

		await expect(canvas.queryByRole('navigation', { name: 'Quick links' })).toBeNull();
		await expect(rail.getByRole('button', { name: 'Overview' })).toHaveAttribute(
			'aria-pressed',
			'false'
		);

		await userEvent.click(rail.getByRole('button', { name: 'Projects' }));
		await expect(await canvas.findByRole('link', { name: 'Checkout redesign' })).toBeVisible();
		await expect(rail.getByRole('button', { name: 'Projects' })).toHaveAttribute(
			'aria-pressed',
			'true'
		);
	}}
	parameters={{
		docs: {
			canvas: { additionalActions: deviceActions() }
		}
	}}
>
	{#snippet template()}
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
	{/snippet}
</Story>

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
