<script lang="ts">
	import Button from '#lib/primitives/button/Button.svelte';
	import Avatar from '#lib/primitives/avatar/Avatar.svelte';
	import Textarea from '#lib/primitives/form/textarea/Textarea.svelte';
	import { Card } from '#lib/primitives/card';
	import { H3 } from '#lib/primitives/typography';
	import { Caption } from '#lib/primitives/typography';

	let reply = $state('');
</script>

<div style="display: flex; flex-direction: column; gap: var(--gap-md); width: min(28rem, 90vw)">
	<Card.Root>
		<Card.Header>
			<H3>Review changes</H3>
		</Card.Header>
		<Card.Content>
			<div class="stack">
				<div class="row">
					<Avatar name="Grace Hopper" alt="" size="sm" />Looks good, one question about retries.
				</div>
				<Textarea
					label="Your reply"
					rows={4}
					maxlength={200}
					placeholder="Leave a comment"
					bind:value={reply}
				/>
				<Caption>{200 - reply.length} characters left</Caption>
			</div>
		</Card.Content>
		<Card.Footer>
			<Button variant="outline" onclick={() => (reply = '')}>Clear</Button>
			<Button disabled={!reply.trim()}>Comment</Button>
		</Card.Footer>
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
</style>
