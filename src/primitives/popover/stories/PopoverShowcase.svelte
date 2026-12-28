<script lang="ts">
	import Popover from '#lib/primitives/popover/Popover.svelte';

	import Avatar from '#lib/primitives/avatar/Avatar.svelte';
	import Badge from '#lib/primitives/badge/Badge.svelte';
	import Button from '#lib/primitives/button/Button.svelte';
	import { Card } from '#lib/primitives/card';
	import Checkbox from '#lib/primitives/form/checkbox/Checkbox.svelte';
	import Input from '#lib/primitives/form/input/Input.svelte';
	import { Caption, H3 } from '#lib/primitives/typography';

	import BellIcon from 'phosphor-svelte/lib/BellIcon';
	import FunnelIcon from 'phosphor-svelte/lib/FunnelIcon';
	import ShareNetworkIcon from 'phosphor-svelte/lib/ShareNetworkIcon';

	const people: Record<string, { role: string; email: string }> = {
		'Ada Lovelace': { role: 'Engineering lead', email: 'ada@example.com' },
		'Grace Hopper': { role: 'Platform', email: 'grace@example.com' },
		'Alan Turing': { role: 'Research', email: 'alan@example.com' }
	};

	const deploys = [
		{ branch: 'checkout-redesign', author: 'Ada Lovelace', failed: true, production: false },
		{ branch: 'main', author: 'Grace Hopper', failed: false, production: true },
		{ branch: 'login-fixes', author: 'Alan Turing', failed: false, production: false }
	];

	const unread = ['Build failed on checkout-redesign', 'Grace approved your review'];

	let notices = $state(unread);
	let filtersOpen = $state(false);
	let failedOnly = $state(false);
	let productionOnly = $state(false);
	let copied = $state(false);

	const filters = $derived(Number(failedOnly) + Number(productionOnly));

	const shown = $derived(
		deploys.filter(
			(deploy) => (!failedOnly || deploy.failed) && (!productionOnly || deploy.production)
		)
	);

	function reset(): void {
		failedOnly = false;
		productionOnly = false;
	}
</script>

<div class="frame">
	<Card.Root>
		<Card.Header>
			<div class="between">
				<H3>Deployments</H3>
				<div class="row">
					<Popover labelledby="notices-title" placement="bottom-end">
						{#snippet trigger(props)}
							<Button variant="outline" aria-label="Notifications, {notices.length} new" {...props}>
								<BellIcon weight="bold" aria-hidden="true" />
								{notices.length}
							</Button>
						{/snippet}
						<div class="panel">
							<H3 id="notices-title">Notifications</H3>
							{#each notices as notice (notice)}
								<div>{notice}</div>
							{:else}
								<Caption>You are all caught up.</Caption>
							{/each}
							<Button
								size="sm"
								variant="outline"
								onclick={() => (notices = notices.length > 0 ? [] : unread)}
							>
								{notices.length > 0 ? 'Mark all as read' : 'Mark all as unread'}
							</Button>
						</div>
					</Popover>
					<Popover labelledby="share-title" placement="bottom-end" onclose={() => (copied = false)}>
						{#snippet trigger(props)}
							<Button {...props}>
								<ShareNetworkIcon weight="bold" aria-hidden="true" />Share
							</Button>
						{/snippet}
						<div class="panel">
							<H3 id="share-title">Share this page</H3>
							<Input label="Link" readonly value="https://example.com/deployments" />
							<Button size="sm" onclick={() => (copied = true)}>
								{copied ? 'Copied' : 'Copy link'}
							</Button>
						</div>
					</Popover>
				</div>
			</div>
		</Card.Header>
		<Card.Content>
			<div class="stack">
				<div>
					<Popover labelledby="filters-title" placement="bottom-start" bind:open={filtersOpen}>
						{#snippet trigger(props)}
							<Button size="sm" variant="outline" {...props}>
								<FunnelIcon weight="bold" aria-hidden="true" />Filters
								{#if filters > 0}
									<Badge>{filters}</Badge>
								{/if}
							</Button>
						{/snippet}
						<div class="panel">
							<H3 id="filters-title">Filters</H3>
							<Checkbox label="Failed only" bind:checked={failedOnly} />
							<Checkbox label="Production only" bind:checked={productionOnly} />
							<div class="row end">
								<Button size="sm" variant="outline" onclick={reset}>Reset</Button>
								<Button size="sm" onclick={() => (filtersOpen = false)}>Done</Button>
							</div>
						</div>
					</Popover>
				</div>
				{#each shown as deploy (deploy.branch)}
					<div class="between">
						<div>
							<strong>{deploy.branch}</strong>
							<div>
								<Popover label={deploy.author} placement="bottom-start">
									{#snippet trigger(props)}
										<Button size="sm" variant="ghost" {...props}>
											<Avatar name={deploy.author} alt="" size="sm" />
											{deploy.author}
										</Button>
									{/snippet}
									<div class="panel">
										<div class="row">
											<Avatar name={deploy.author} alt="" />
											<div>
												<strong>{deploy.author}</strong>
												<div>{people[deploy.author].role}</div>
											</div>
										</div>
										<Button size="sm" variant="outline" href="mailto:{people[deploy.author].email}">
											Send email
										</Button>
									</div>
								</Popover>
							</div>
						</div>
						<Badge variant={deploy.failed ? 'destructive' : 'outline'}>
							{deploy.failed ? 'FAILED' : deploy.production ? 'LIVE' : 'READY'}
						</Badge>
					</div>
				{:else}
					<Caption>No deployment matches these filters.</Caption>
				{/each}
			</div>
		</Card.Content>
	</Card.Root>
</div>

<style>
	.frame {
		width: min(32rem, 90vw);
	}

	.stack,
	.panel {
		display: flex;
		flex-direction: column;
		gap: var(--gap-md);
	}

	.panel {
		min-width: 15rem;
	}

	.between,
	.row {
		display: flex;
		align-items: center;
		gap: var(--gap-sm);
	}

	.between {
		justify-content: space-between;
	}

	.end {
		justify-content: flex-end;
	}
</style>
