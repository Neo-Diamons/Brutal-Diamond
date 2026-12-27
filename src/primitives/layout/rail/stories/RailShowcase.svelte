<script lang="ts">
	import { Rail } from '#lib/primitives/layout/rail';

	import Avatar from '#lib/primitives/avatar/Avatar.svelte';
	import Badge, { type BadgeVariant } from '#lib/primitives/badge/Badge.svelte';
	import Button from '#lib/primitives/button/Button.svelte';
	import { Card } from '#lib/primitives/card';
	import Switch from '#lib/primitives/form/switch/Switch.svelte';
	import Textarea from '#lib/primitives/form/textarea/Textarea.svelte';
	import { Shell } from '#lib/primitives/layout/shell';
	import { List } from '#lib/primitives/list';
	import Progress from '#lib/primitives/progress/Progress.svelte';
	import { Caption, H1, H2 } from '#lib/primitives/typography';

	import FolderIcon from 'phosphor-svelte/lib/FolderIcon';
	import GearIcon from 'phosphor-svelte/lib/GearIcon';
	import PaperPlaneTiltIcon from 'phosphor-svelte/lib/PaperPlaneTiltIcon';
	import TrayIcon from 'phosphor-svelte/lib/TrayIcon';
	import UsersIcon from 'phosphor-svelte/lib/UsersIcon';

	const sections = [
		{ id: 'inbox', label: 'Inbox', icon: TrayIcon },
		{ id: 'projects', label: 'Projects', icon: FolderIcon },
		{ id: 'team', label: 'Team', icon: UsersIcon }
	];

	const titles: Record<string, string> = {
		inbox: 'Inbox',
		projects: 'Projects',
		team: 'Team',
		settings: 'Settings'
	};

	let section = $state('inbox');

	let threads = $state([
		{
			from: 'Ada Lovelace',
			subject: 'Checkout is ready for review',
			body: 'The new payment step is on staging. Can you try it before Friday?',
			replies: [] as string[]
		},
		{
			from: 'Grace Hopper',
			subject: 'Build failed on main',
			body: 'A payment test times out. I am looking into it this morning.',
			replies: [] as string[]
		},
		{
			from: 'Alan Turing',
			subject: 'Release notes for 2.4',
			body: 'I wrote a first draft. Add anything I missed.',
			replies: [] as string[]
		}
	]);

	let openSubject = $state('Checkout is ready for review');

	const open = $derived(threads.find((thread) => thread.subject === openSubject) ?? threads[0]);

	let draft = $state('');

	function send(): void {
		open.replies.push(draft.trim());
		draft = '';
	}

	const projects: {
		name: string;
		done: number;
		status: string;
		variant: BadgeVariant;
	}[] = [
		{ name: 'Checkout redesign', done: 80, status: 'ON TRACK', variant: 'primary' },
		{ name: 'Mobile app', done: 45, status: 'AT RISK', variant: 'destructive' },
		{ name: 'Design system', done: 100, status: 'SHIPPED', variant: 'outline' }
	];

	const members = [
		{ name: 'Ada Lovelace', role: 'Engineering lead', status: 'ONLINE' },
		{ name: 'Grace Hopper', role: 'Platform', status: 'ONLINE' },
		{ name: 'Alan Turing', role: 'Research', status: 'AWAY' },
		{ name: 'Katherine Johnson', role: 'Data', status: 'AWAY' }
	];

	let mentions = $state(true);
	let digest = $state(false);
</script>

<div style="height: var(--shell-story-height, 100vh)">
	<Shell.Root>
		<Rail.Root bind:value={section} label="Sections">
			<Rail.Header><Avatar name="Acme Studio" size="sm" /></Rail.Header>
			<Rail.Group label="Work">
				{#each sections as entry (entry.id)}
					<Rail.Item value={entry.id} label={entry.label}>
						<entry.icon weight="bold" aria-hidden="true" />
					</Rail.Item>
				{/each}
			</Rail.Group>
			<Rail.Footer>
				<Rail.Item value="settings" label="Settings">
					<GearIcon weight="bold" aria-hidden="true" />
				</Rail.Item>
			</Rail.Footer>
		</Rail.Root>
		<Shell.Main>
			<div class="page">
				<H1>{titles[section]}</H1>

				{#if section === 'inbox'}
					<div class="columns">
						<List.Root variant="secondary">
							{#each threads as thread (thread.subject)}
								<List.Item
									active={thread === open}
									description={thread.from}
									onclick={() => (openSubject = thread.subject)}
								>
									{thread.subject}
								</List.Item>
							{/each}
						</List.Root>
						<Card.Root>
							<Card.Header><H2>{open.subject}</H2></Card.Header>
							<Card.Content>
								<div class="stack">
									<div class="person">
										<Avatar name={open.from} alt="" size="sm" />
										<Caption>{open.from}</Caption>
									</div>
									<div>{open.body}</div>
									{#each open.replies as reply, index (index)}
										<div class="person">
											<Badge variant="outline">YOU</Badge>
											{reply}
										</div>
									{/each}
									<Textarea label="Reply" placeholder="Write a reply" bind:value={draft} />
								</div>
							</Card.Content>
							<Card.Footer>
								<Button disabled={draft.trim() === ''} onclick={send}>
									<PaperPlaneTiltIcon weight="bold" aria-hidden="true" />
									Send
								</Button>
							</Card.Footer>
						</Card.Root>
					</div>
				{:else if section === 'projects'}
					<div class="grid">
						{#each projects as project (project.name)}
							<Card.Root>
								<Card.Header><H2>{project.name}</H2></Card.Header>
								<Card.Content>
									<div class="stack">
										<Progress label="Progress" value={project.done} showValue />
										<div><Badge variant={project.variant}>{project.status}</Badge></div>
									</div>
								</Card.Content>
							</Card.Root>
						{/each}
					</div>
				{:else if section === 'team'}
					<div class="grid">
						{#each members as member (member.name)}
							<Card.Root>
								<Card.Content>
									<div class="stack">
										<div class="person">
											<Avatar name={member.name} alt="" />
											<div>
												<strong>{member.name}</strong>
												<div>{member.role}</div>
											</div>
										</div>
										<div>
											<Badge variant={member.status === 'ONLINE' ? 'primary' : 'outline'}>
												{member.status}
											</Badge>
										</div>
									</div>
								</Card.Content>
							</Card.Root>
						{/each}
					</div>
				{:else}
					<Card.Root>
						<Card.Header><H2>Notifications</H2></Card.Header>
						<Card.Content>
							<div class="stack">
								<Switch label="Mentions" bind:checked={mentions} />
								<Switch label="Weekly digest" bind:checked={digest} />
							</div>
						</Card.Content>
					</Card.Root>
				{/if}
			</div>
		</Shell.Main>
	</Shell.Root>
</div>

<style>
	.page {
		display: flex;
		flex-direction: column;
		gap: var(--gap-lg);
		max-width: var(--width-container);
		padding: var(--space-9);
	}

	.columns,
	.grid {
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(var(--width-card-min), 1fr));
		align-items: start;
		gap: var(--gap-lg);
	}

	.stack {
		display: flex;
		flex-direction: column;
		gap: var(--gap-md);
	}

	.person {
		display: flex;
		align-items: center;
		gap: var(--gap-md);
	}
</style>
