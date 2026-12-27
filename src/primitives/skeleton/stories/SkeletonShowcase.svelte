<script lang="ts">
	import { skeleton } from '#lib/primitives/skeleton/Skeleton.svelte';

	import Avatar from '#lib/primitives/avatar/Avatar.svelte';
	import Badge from '#lib/primitives/badge/Badge.svelte';
	import Button from '#lib/primitives/button/Button.svelte';
	import { Card } from '#lib/primitives/card';
	import Progress from '#lib/primitives/progress/Progress.svelte';
	import { Caption, H3, P } from '#lib/primitives/typography';

	const comments = [
		{ author: 'Grace Hopper', text: 'The payment step works on staging.' },
		{ author: 'Alan Turing', text: 'I will write the release notes.' }
	];

	let loading = $state(true);

	$effect(() => {
		if (!loading) return;
		const timer = setTimeout(() => (loading = false), 2000);
		return () => clearTimeout(timer);
	});
</script>

<div class="frame">
	<div>
		<Button size="sm" variant="outline" disabled={loading} onclick={() => (loading = true)}>
			{loading ? 'Loading' : 'Reload'}
		</Button>
	</div>
	<Card.Root>
		<Card.Header>
			<div class="row">
				<Avatar name="Ada Lovelace" alt="" size="lg" {@attach skeleton(loading)} />
				<div class="heading">
					<H3 {@attach skeleton(loading)}>Checkout redesign</H3>
					<Badge {@attach skeleton(loading)}>IN REVIEW</Badge>
				</div>
			</div>
		</Card.Header>
		<Card.Content>
			<div class="stack">
				<P {@attach skeleton(loading)}>
					A shorter payment flow with saved cards and a clearer order summary.
				</P>
				<div {@attach skeleton(loading)}>
					<Progress label="Sprint" value={80} showValue />
				</div>
				{#each comments as comment (comment.author)}
					<div class="row">
						<Avatar name={comment.author} alt="" size="sm" {@attach skeleton(loading)} />
						<div class="heading">
							<div {@attach skeleton(loading)}><Caption>{comment.author}</Caption></div>
							<div {@attach skeleton(loading)}>{comment.text}</div>
						</div>
					</div>
				{/each}
			</div>
		</Card.Content>
		<Card.Footer>
			<Button variant="outline" {@attach skeleton(loading)}>Comment</Button>
			<Button {@attach skeleton(loading)}>Approve</Button>
		</Card.Footer>
	</Card.Root>
</div>

<style>
	.frame,
	.stack,
	.heading {
		display: flex;
		flex-direction: column;
		gap: var(--gap-md);
	}

	.frame {
		width: min(28rem, 90vw);
	}

	.heading {
		align-items: flex-start;
		gap: var(--gap-sm);
	}

	.row {
		display: flex;
		align-items: center;
		gap: var(--gap-md);
	}
</style>
