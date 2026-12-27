<script lang="ts">
	import { Card } from '#lib/primitives/card';

	import Button from '#lib/primitives/button/Button.svelte';
	import H3 from '#lib/primitives/typography/h3/H3.svelte';
	import P from '#lib/primitives/typography/p/P.svelte';
	import { primaryImage } from '#lib/testing/story/primary-image.svelte';

	const tall = primaryImage(400, 600);

	const notes = [
		'The media column keeps its full height while the text beside it scrolls.',
		'The header stays pinned above the content, and the footer stays pinned below it.',
		'Give the card a fixed height, or a max height on its container, to turn scrolling on.',
		'The content becomes focusable by itself when it scrolls, so keyboard users can scroll it.',
		'Without a height, the card simply grows to fit all of its content.',
		'Buttons in a flush footer share the row equally and stay visible at all times.'
	];
</script>

<div style="width: 46rem; max-width: 100%; margin-inline: auto">
	<Card.Root orientation="horizontal" style="--card-horizontal-max-height: 18rem">
		<Card.Media src={tall.src} alt="Cover" />
		<Card.Header><H3>Release notes</H3></Card.Header>
		<Card.Content aria-label="Release notes">
			{#each notes as note (note)}
				<P>{note}</P>
			{/each}
		</Card.Content>
		<Card.Footer flush>
			<Button variant="outline">Dismiss</Button>
			<Button>Update now</Button>
		</Card.Footer>
	</Card.Root>
</div>
