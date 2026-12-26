<script module lang="ts">
	import { defineMeta } from '@storybook/svelte-vite';

	import Avatar from '#lib/primitives/avatar/Avatar.svelte';
	import Button from '#lib/primitives/button/Button.svelte';
	import Caption from '#lib/primitives/typography/caption/Caption.svelte';
	import H3 from '#lib/primitives/typography/h3/H3.svelte';
	import P from '#lib/primitives/typography/p/P.svelte';
	import { deviceActions } from '#lib/testing/devices';
	import { primaryImage } from '#lib/testing/primary-image.svelte';
	import { Card } from '.';

	const { Story } = defineMeta({ title: 'Primitives/Card', component: Card.Root });
</script>

<script lang="ts">
	const wide = primaryImage(400, 140);
	const square = primaryImage(400, 400);
	const tall = primaryImage(400, 600);
	const scene = `data:image/svg+xml,${encodeURIComponent(
		`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 300 400" preserveAspectRatio="xMidYMid slice">
			<rect width="300" height="400" fill="#1e2a5a"/>
			<circle cx="215" cy="85" r="42" fill="#ffd166"/>
			<path d="M0 240 90 130l70 90 50-55 90 105v130H0Z" fill="#5b6fb5"/>
			<path d="M0 300 75 225l75 80 65-60 85 70v85H0Z" fill="#ef476f"/>
			<path d="M0 350q80-55 160-10t140-20v80H0Z" fill="#06d6a0"/>
		</svg>`
	)}`;
	const notes = [
		'The media column keeps its full height while the text beside it scrolls.',
		'The header stays pinned above the content, and the footer stays pinned below it.',
		'Give the card a fixed height, or a max height on its container, to turn scrolling on.',
		'The content becomes focusable by itself when it scrolls, so keyboard users can scroll it.',
		'Without a height, the card simply grows to fit all of its content.',
		'Buttons in a flush footer share the row equally and stay visible at all times.'
	];
</script>

<Story name="Basic">
	{#snippet template()}
		<div style="width: 24rem">
			<Card.Root>
				<Card.Header>
					<H3>Card title</H3>
					<P>A short description of the card.</P>
				</Card.Header>
				<Card.Content><P>Cards compose a header, content and footer slot.</P></Card.Content>
				<Card.Footer>
					<Button variant="outline">Cancel</Button>
					<Button>Save</Button>
				</Card.Footer>
			</Card.Root>
		</div>
	{/snippet}
</Story>

<Story name="Scrolling content">
	{#snippet template()}
		<Card.Root style="max-height: 21rem; max-width: 24rem">
			<Card.Header divided>
				<H3>Terms of Service</H3>
				<P>Review the terms before accepting the agreement.</P>
			</Card.Header>
			<Card.Content aria-label="Terms">
				<P>
					We may update features or limits as the service evolves. When those changes materially
					affect your workflow, we will notify your workspace administrators.
				</P>
				<P>
					By continuing, you agree to keep your account credentials secure and to follow your
					organization's acceptable use policies.
				</P>
			</Card.Content>
			<Card.Footer>
				<Button variant="outline">Decline</Button>
				<Button>Accept</Button>
			</Card.Footer>
		</Card.Root>
	{/snippet}
</Story>

<Story name="Header actions">
	{#snippet template()}
		<Card.Root style="width: 24rem">
			<Card.Header>
				<H3>Project</H3>
				<P>Updated today.</P>
				{#snippet actions()}
					<Button size="sm" variant="outline">Edit</Button>
				{/snippet}
			</Card.Header>
			<Card.Content><P>The actions stay at the end, even when the title wraps.</P></Card.Content>
		</Card.Root>
	{/snippet}
</Story>

<Story name="Flush footer">
	{#snippet template()}
		<div style="width: 24rem">
			<Card.Root>
				<Card.Content>
					<P>Buttons share the footer 50/50, flush with the card edges.</P>
				</Card.Content>
				<Card.Footer flush>
					<Button variant="outline">Cancel</Button>
					<Button>Save</Button>
				</Card.Footer>
			</Card.Root>
		</div>
	{/snippet}
</Story>

<Story name="With media">
	{#snippet template()}
		<div style="width: 24rem">
			<Card.Root>
				<Card.Media src={wide.src} alt="Preview" />
				<Card.Content><P>Media sits flush at the top of the card.</P></Card.Content>
			</Card.Root>
		</div>
	{/snippet}
</Story>

<Story name="Overlay">
	{#snippet template()}
		<div style="display: flex; flex-wrap: wrap; align-items: start; gap: 2rem">
			<Card.Root overlay style="width: 20rem">
				<Card.Media src={scene} alt="Mountains at night" ratio="3 / 4" />
				<Card.Header>
					<H3>Night shift</H3>
					<P>Updated today.</P>
				</Card.Header>
				<Card.Content><P>The text sits on the image and stays readable.</P></Card.Content>
				<Card.Footer>
					<Button variant="outline">Save</Button>
					<Button>Read</Button>
				</Card.Footer>
			</Card.Root>
			<Card.Root
				overlay
				style="width: 20rem; --card-padding: var(--space-4); --card-padding-edge: var(--space-4)"
			>
				<Card.Media src={scene} alt="Post by Ada Lovelace" ratio="3 / 4" />
				<Card.Content>
					<div style="display: flex; align-items: center; gap: var(--gap-sm)">
						<Avatar name="Ada Lovelace" size="sm" alt="" />
						<div style="display: flex; flex-direction: column">
							<strong>Ada Lovelace</strong>
							<Caption>2 h ago · 128 likes</Caption>
						</div>
					</div>
				</Card.Content>
			</Card.Root>
		</div>
	{/snippet}
</Story>

<Story name="Media ratios">
	{#snippet template()}
		<div style="column-count: 2; column-gap: 1rem; width: 32rem">
			{#each ['1 / 1', '16 / 9', '4 / 3', '3 / 4'] as ratio (ratio)}
				<Card.Root style="break-inside: avoid; margin-bottom: 1rem">
					<Card.Media src={square.src} alt="Ratio {ratio}" {ratio} />
					<Card.Content><P>{ratio}</P></Card.Content>
				</Card.Root>
			{/each}
		</div>
	{/snippet}
</Story>

<Story name="Broken media">
	{#snippet template()}
		<div style="width: 24rem">
			<Card.Root>
				<Card.Media src="/missing.jpg" alt="Preview" />
				<Card.Content><P>The image failed to load, so a placeholder is shown.</P></Card.Content>
			</Card.Root>
		</div>
	{/snippet}
</Story>

<Story
	name="Horizontal scroll"
	parameters={{ docs: { canvas: { additionalActions: deviceActions('40rem') } } }}
>
	{#snippet template()}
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
	{/snippet}
</Story>
