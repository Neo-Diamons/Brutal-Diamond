<script lang="ts">
	import VirtualList from '#lib/primitives/virtual-list/VirtualList.svelte';

	import Badge from '#lib/primitives/badge/Badge.svelte';
	import Avatar from '#lib/primitives/avatar/Avatar.svelte';
	import { Card } from '#lib/primitives/card';
	import { List } from '#lib/primitives/list';
	import { H3 } from '#lib/primitives/typography';

	const people = ['Ada', 'Grace', 'Alan', 'Barbara'];

	const actions = [
		'deployed to production',
		'opened a review',
		'pushed 3 commits',
		'broke the build'
	];

	const events = Array.from({ length: 10000 }, (_, index) => ({
		id: index,
		who: people[index % people.length],
		what: actions[(index * 7) % actions.length],
		minutes: index + 2,
		failed: (index * 7) % actions.length === 3
	}));
</script>

<div style="width: 34rem; max-width: 100%">
	<div style="display: flex; flex-direction: column; gap: var(--gap-md); width: 100%">
		<Card.Root>
			<Card.Header>
				<div class="between">
					<H3>Activity</H3>
					<Badge variant="outline">10,000 events</Badge>
				</div>
			</Card.Header>
			<Card.Content>
				<VirtualList
					label="Activity"
					viewportHeight="22rem"
					estimate="4rem"
					items={events}
					key={(event) => event.id}
				>
					{#snippet item(event)}
						<List.Item
							badge={event.failed ? 'FAIL' : undefined}
							description="{event.minutes} minutes ago"
						>
							<span class="row">
								<Avatar name={event.who} alt="" size="sm" />{event.who}
								{event.what}
							</span>
						</List.Item>
					{/snippet}
				</VirtualList>
			</Card.Content>
		</Card.Root>
	</div>
</div>

<style>
	.row {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: var(--gap-md);
	}

	.between {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: var(--gap-md);
	}
</style>
