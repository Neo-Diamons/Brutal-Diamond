<script lang="ts">
	import Video from '#lib/primitives/video/Video.svelte';

	import sampleVideo from '#lib/testing/story/sample-clip.webm?url';
	import Button from '#lib/primitives/button/Button.svelte';
	import Badge from '#lib/primitives/badge/Badge.svelte';
	import Progress from '#lib/primitives/progress/Progress.svelte';
	import { Card } from '#lib/primitives/card';
	import { H3 } from '#lib/primitives/typography';

	import CheckIcon from 'phosphor-svelte/lib/CheckIcon';

	let watched = $state(false);
</script>

<div style="display: flex; flex-direction: column; gap: var(--gap-md); width: min(40rem, 90vw)">
	<Video src={sampleVideo} aria-label="Onboarding tour" muted showSettings />
	<Card.Root>
		<Card.Content>
			<div class="between">
				<H3>Lesson 2: your first deploy</H3>
				<Badge variant="outline">4 min</Badge>
			</div>
			<Progress label="Course progress" value={watched ? 40 : 20} showValue />
			<div class="row">
				<Button aria-pressed={watched} onclick={() => (watched = !watched)}>
					<CheckIcon weight="bold" aria-hidden="true" />Watched
				</Button>
				<Button variant="outline">Next lesson</Button>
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

	.between {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: var(--gap-md);
	}
</style>
