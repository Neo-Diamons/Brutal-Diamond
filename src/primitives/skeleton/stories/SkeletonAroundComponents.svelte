<script lang="ts">
	import { skeleton } from '#lib/primitives/skeleton/Skeleton.svelte';

	import { Avatar } from '#lib/primitives/avatar';
	import { Badge } from '#lib/primitives/badge';
	import { Button } from '#lib/primitives/button';
	import { Card } from '#lib/primitives/card';
	import { Input, Slider, Switch, Textarea } from '#lib/primitives/form';
	import { Notice } from '#lib/primitives/notice';
	import { Progress } from '#lib/primitives/progress';
	import { H3, Link, P } from '#lib/primitives/typography';

	let loading = $state(true);
</script>

<div style="display: grid; gap: 1rem; width: 28rem">
	<Switch label="Loading" bind:checked={loading} />
	<Notice variant="info" {@attach skeleton(loading)}>
		Your changes are saved automatically every few seconds.
	</Notice>
	<Card.Root>
		<Card.Header>
			<div style="display: flex; align-items: center; gap: 1rem">
				<Avatar name="Ada Lovelace" {@attach skeleton(loading)} />
				<div style="display: grid; gap: 0.25rem; justify-items: start">
					<H3 {@attach skeleton(loading)}>Ada Lovelace</H3>
					<Badge variant="secondary" {@attach skeleton(loading)}>Maintainer</Badge>
				</div>
			</div>
		</Card.Header>
		<Card.Content>
			<P {@attach skeleton(loading)}>
				Writes the analytical engine notes and reviews every pull request before it ships.
			</P>
			<Link href="#profile" {@attach skeleton(loading)}>View public profile</Link>
			<Input
				id="skeleton-email"
				label="Email"
				value="ada@example.com"
				{@attach skeleton(loading)}
			/>
			<Switch label="Email notifications" checked {@attach skeleton(loading)} />
			<Switch label="Weekly digest" {@attach skeleton(loading)} />
			<Slider
				label="Review load"
				min={0}
				max={100}
				value={60}
				showValue
				{@attach skeleton(loading)}
			/>
			<Progress label="Profile completion" value={80} showValue {@attach skeleton(loading)} />
			<Textarea label="Bio" rows={3} value="Mathematician." {@attach skeleton(loading)} />
		</Card.Content>
		<Card.Footer>
			<Button variant="outline" {@attach skeleton(loading)}>Cancel</Button>
			<Button {@attach skeleton(loading)}>Save changes</Button>
		</Card.Footer>
	</Card.Root>
</div>
