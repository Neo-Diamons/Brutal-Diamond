<script lang="ts">
	import { Card } from '#lib/primitives/card';

	import Avatar from '#lib/primitives/avatar/Avatar.svelte';
	import Button from '#lib/primitives/button/Button.svelte';
	import Caption from '#lib/primitives/typography/caption/Caption.svelte';
	import H3 from '#lib/primitives/typography/h3/H3.svelte';
	import P from '#lib/primitives/typography/p/P.svelte';

	const scene = `data:image/svg+xml,${encodeURIComponent(
		`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 300 400" preserveAspectRatio="xMidYMid slice">
				<rect width="300" height="400" fill="#1e2a5a"/>
				<circle cx="215" cy="85" r="42" fill="#ffd166"/>
				<path d="M0 240 90 130l70 90 50-55 90 105v130H0Z" fill="#5b6fb5"/>
				<path d="M0 300 75 225l75 80 65-60 85 70v85H0Z" fill="#ef476f"/>
				<path d="M0 350q80-55 160-10t140-20v80H0Z" fill="#06d6a0"/>
			</svg>`
	)}`;
</script>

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
