<script lang="ts">
	import Badge from '#lib/primitives/badge/Badge.svelte';
	import Separator from '#lib/primitives/separator/Separator.svelte';
	import Avatar from '#lib/primitives/avatar/Avatar.svelte';
	import { Card } from '#lib/primitives/card';
	import { P } from '#lib/primitives/typography';
	import { H3 } from '#lib/primitives/typography';
	import { Caption } from '#lib/primitives/typography';

	const backups = ['Grace Hopper', 'Alan Turing', 'Barbara Liskov'];
</script>

<div style="display: flex; flex-direction: column; gap: var(--gap-md); width: min(28rem, 90vw)">
	<Card.Root>
		<Card.Header>
			<H3>On call this week</H3>
		</Card.Header>
		<Card.Content>
			<div class="stack">
				<div class="row">
					<Avatar name="Ada Lovelace" alt="" size="lg" />
					<div class="grow">
						<strong>Ada Lovelace</strong>
						<P>Primary, until Monday</P>
					</div>
					<Badge>ON CALL</Badge>
				</div>
				<Separator />
				<div class="row">
					{#each backups as name (name)}
						<Avatar {name} />
					{/each}
					<Caption>3 backups</Caption>
				</div>
			</div>
		</Card.Content>
	</Card.Root>
</div>

<style>
	.row {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: var(--gap-md);
	}

	.stack {
		display: flex;
		flex-direction: column;
		gap: var(--gap-md);
	}

	.grow {
		flex: 1;
		min-inline-size: 0;
	}
</style>
