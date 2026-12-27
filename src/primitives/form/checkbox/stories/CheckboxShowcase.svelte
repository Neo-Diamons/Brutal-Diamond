<script lang="ts">
	import Checkbox from '#lib/primitives/form/checkbox/Checkbox.svelte';

	import Button from '#lib/primitives/button/Button.svelte';
	import Progress from '#lib/primitives/progress/Progress.svelte';
	import { Card } from '#lib/primitives/card';
	import { H3 } from '#lib/primitives/typography';

	const tasks = [
		'Connect a domain',
		'Add environment variables',
		'Invite your team',
		'Enable alerts'
	];

	let done = $state(['Connect a domain']);
</script>

<div style="display: flex; flex-direction: column; gap: var(--gap-md); width: min(28rem, 90vw)">
	<Card.Root>
		<Card.Header>
			<H3>Before you launch</H3>
		</Card.Header>
		<Card.Content>
			<div class="stack">
				<Progress label="Checklist" value={done.length} max={tasks.length} showValue />
				{#each tasks as task (task)}
					<Checkbox
						label={task}
						checked={done.includes(task)}
						onchange={() =>
							(done = done.includes(task) ? done.filter((t) => t !== task) : [...done, task])}
					/>
				{/each}
			</div>
		</Card.Content>
		<Card.Footer>
			<Button disabled={done.length < tasks.length}>Launch</Button>
		</Card.Footer>
	</Card.Root>
</div>

<style>
	.stack {
		display: flex;
		flex-direction: column;
		gap: var(--gap-md);
	}
</style>
