<script lang="ts">
	import { Combobox } from '#lib/primitives/form/combobox';

	import Avatar from '#lib/primitives/avatar/Avatar.svelte';
	import Badge from '#lib/primitives/badge/Badge.svelte';
	import Button from '#lib/primitives/button/Button.svelte';
	import { Card } from '#lib/primitives/card';
	import { Caption, H3 } from '#lib/primitives/typography';

	const teams = [
		{
			name: 'Engineering',
			people: [
				{ id: 'ada', name: 'Ada Lovelace', role: 'Backend', away: false },
				{ id: 'grace', name: 'Grace Hopper', role: 'Compilers', away: false }
			]
		},
		{
			name: 'Design',
			people: [
				{ id: 'susan', name: 'Susan Kare', role: 'Icons', away: false },
				{ id: 'alan', name: 'Alan Kay', role: 'Interfaces', away: true }
			]
		},
		{
			name: 'Platform',
			people: [{ id: 'linus', name: 'Linus Torvalds', role: 'Infrastructure', away: false }]
		}
	];

	const categories = [
		{ name: 'Type', labels: ['Bug', 'Feature', 'Refactor'] },
		{ name: 'Area', labels: ['Checkout', 'Accounts', 'Billing'] },
		{ name: 'Priority', labels: ['Urgent', 'Can wait'] }
	];

	let reviewers = $state(['grace']);
	let labels = $state(['Bug', 'Checkout']);
</script>

<div style="width: 26rem; max-width: 100%">
	<Card.Root>
		<Card.Header>
			<H3>Open a pull request</H3>
			<Caption>checkout-redesign into main</Caption>
		</Card.Header>
		<Card.Content>
			<div class="fields">
				<Combobox.Root label="Reviewers" multiple bind:value={reviewers}>
					<Combobox.Input placeholder="Search a teammate" />
					<Combobox.Content messages={{ empty: 'Nobody found' }}>
						{#each teams as team (team.name)}
							<Combobox.Group label={team.name}>
								{#each team.people as person (person.id)}
									<Combobox.Item value={person.id} label={person.name} disabled={person.away}>
										<span class="person">
											<Avatar name={person.name} alt="" size="sm" />
											<span class="identity">
												{person.name}
												<Caption>{person.away ? 'On leave' : person.role}</Caption>
											</span>
										</span>
									</Combobox.Item>
								{/each}
							</Combobox.Group>
						{/each}
					</Combobox.Content>
				</Combobox.Root>
				<Combobox.Root label="Labels" multiple bind:value={labels}>
					<Combobox.Input placeholder="Add a label" />
					<Combobox.Content messages={{ empty: 'No label found' }}>
						{#each categories as category (category.name)}
							<Combobox.Group label={category.name}>
								{#each category.labels as label (label)}
									<Combobox.Item value={label}>{label}</Combobox.Item>
								{/each}
							</Combobox.Group>
						{/each}
					</Combobox.Content>
				</Combobox.Root>
				{#if labels.includes('Urgent')}
					<Badge variant="destructive">Reviewers are notified right away</Badge>
				{/if}
			</div>
		</Card.Content>
		<Card.Footer>
			<Button variant="outline">Save draft</Button>
			<Button disabled={reviewers.length === 0}>
				Request {reviewers.length}
				{reviewers.length === 1 ? 'review' : 'reviews'}
			</Button>
		</Card.Footer>
	</Card.Root>
</div>

<style>
	.fields {
		display: flex;
		flex-direction: column;
		gap: var(--form-gap);
	}

	.person {
		display: flex;
		flex: 1;
		align-items: center;
		gap: var(--gap-md);
	}

	.identity {
		display: flex;
		flex-direction: column;
	}
</style>
